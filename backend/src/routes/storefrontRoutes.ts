import crypto from 'node:crypto';
import { Router } from 'express';
import { z } from 'zod';
import { ENV } from '../config/env';
import {
  AuthedRequest,
  optionalCustomerAuth,
  signAuthToken,
} from '../middleware/auth';
import { asyncRoute, HttpError, paramStr } from '../middleware/errorHandler';
import { CmsRepository } from '../repositories/CmsRepository';
import { CrmRepository } from '../repositories/CrmRepository';

function resolveScopedUserId(
  req: AuthedRequest,
  requestedUserId?: string | null,
): string {
  const cleanRequested = requestedUserId?.trim() || undefined;
  if (req.auth?.role === 'customer') {
    if (cleanRequested && cleanRequested !== req.auth.sub) {
      throw new HttpError(
        403,
        'Forbidden: cannot access another customer account',
        'FORBIDDEN',
      );
    }
    return req.auth.sub;
  }
  return cleanRequested || 'usr-rohan';
}

function assertOrderOwner(req: AuthedRequest, orderUserId?: string | null): void {
  if (req.auth?.role === 'customer' && orderUserId && orderUserId !== req.auth.sub) {
    throw new HttpError(
      403,
      'Forbidden: order belongs to another customer',
      'FORBIDDEN',
    );
  }
}

const PlaceOrderSchema = z.object({
  userId: z.string().optional(),
  customerName: z.string().min(2),
  customerPhone: z.string().min(6),
  hubName: z.string().min(2),
  addressSummary: z.string().min(4),
  paymentMethod: z.enum(['upi', 'wallet', 'card', 'cod']),
  couponCode: z.string().nullable().optional(),
  tip: z.number().int().nonnegative().default(0),
  deliveryNote: z.string().optional(),
  deliverySlot: z.string().optional(),
  noCarryBag: z.boolean().optional(),
  redeemCoins: z.boolean().optional(),
  isGiftOrder: z.boolean().optional(),
  giftMessage: z.string().optional(),
  items: z
    .array(
      z.object({
        productId: z.string().min(1),
        variantId: z.string().min(1),
        quantity: z.number().int().positive(),
      }),
    )
    .min(1),
});

const ValidateCouponSchema = z.object({
  code: z.string().min(1),
  itemTotal: z.number().nonnegative(),
});

const CreateTicketSchema = z.object({
  orderNumber: z.string().min(2),
  customerName: z.string().optional(),
  issueType: z.string().min(2),
  message: z.string().min(1),
});

const VerifyOtpSchema = z.object({
  phone: z.string().min(6),
  otp: z.string().min(4).max(6).default('1234'),
  fullName: z.string().optional(),
  email: z.string().optional(),
  preferredHub: z.string().optional(),
  authProvider: z.string().optional(),
});

const UpdateProfileSchema = z.object({
  fullName: z.string().min(2).optional(),
  email: z.string().email().optional(),
  preferredHub: z.string().min(2).optional(),
  isPassMember: z.boolean().optional(),
  walletDelta: z.number().int().optional(),
  loyaltyDelta: z.number().int().optional(),
});

const CancelOrderSchema = z.object({
  reason: z.string().default('Cancelled by customer'),
});

const RateOrderSchema = z.object({
  rating: z.number().int().min(1).max(5),
});

const CustomerOrderMessageSchema = z.object({
  sender: z.enum(['user', 'rider']).default('user'),
  text: z.string().min(1),
});

const PaymentVerifySchema = z.object({
  paymentMethod: z.enum(['upi', 'wallet', 'card', 'cod']),
  amount: z.number().int().positive(),
  orderRef: z.string().min(2).optional(),
  transactionId: z.string().optional(),
});

const AddressSchema = z.object({
  id: z.string().min(1),
  userId: z.string().min(1).default('usr-rohan'),
  label: z.enum(['Home', 'Work', 'Other']),
  flatDetails: z.string().min(2),
  landmark: z.string().nullable().optional(),
  area: z.string().min(2),
  etaMins: z.number().int().positive().default(10),
  isDefault: z.boolean().default(false),
});

const WalletTopUpSchema = z.object({
  userId: z.string().min(1).default('usr-rohan'),
  amount: z.number().int().min(1).max(25000),
  title: z.string().optional(),
  subtitle: z.string().optional(),
});

const CartSyncSchema = z.object({
  userId: z.string().min(1).default('usr-rohan'),
  items: z.array(
    z.object({
      productId: z.string().min(1),
      variantId: z.string().min(1),
      quantity: z.number().int().min(1),
    }),
  ),
});

const ShoppingListSaveSchema = z.object({
  id: z.string().min(1),
  userId: z.string().min(1).default('usr-rohan'),
  title: z.string().min(1),
  emoji: z.string().default('📝'),
  subtitle: z.string().default(''),
  items: z.array(
    z.object({
      productId: z.string().min(1),
      variantId: z.string().min(1),
      quantity: z.number().int().min(1),
    }),
  ),
});

const SubscriptionSaveSchema = z.object({
  id: z.string().min(1),
  userId: z.string().min(1).default('usr-rohan'),
  productId: z.string().min(1),
  variantId: z.string().min(1),
  frequency: z.enum(['Daily', 'Alternate Days', 'Weekends']),
  slotLabel: z.string().default('7:00 AM Morning Drop'),
  paused: z.boolean().default(false),
  nextDelivery: z.string().default('Tomorrow, 7:00 AM'),
});

/**
 * Public Storefront REST endpoints designed for the QuickDrop React Native app.
 */
export function createStorefrontRouter(
  cmsRepo: CmsRepository,
  crmRepo: CrmRepository,
): Router {
  const router = Router();

  router.get(
    '/catalog/home',
    asyncRoute(async (_req, res) => {
      const [
        categories,
        banners,
        products,
        darkStores,
        collections,
        combos,
        coupons,
        storefrontConfig,
      ] = await Promise.all([
        cmsRepo.listCategories(true),
        cmsRepo.listBanners(true),
        cmsRepo.listProducts({ onlyPublished: true }),
        cmsRepo.listDarkStores(),
        cmsRepo.listCollections(true),
        cmsRepo.listCombos(true),
        cmsRepo.listCoupons(true),
        cmsRepo.getStorefrontConfig(),
      ]);
      res.json({
        data: {
          categories,
          banners,
          products,
          darkStores,
          collections,
          combos,
          coupons,
          storefrontConfig,
        },
        source: 'backend_api',
        timestamp: new Date().toISOString(),
      });
    }),
  );

  router.get(
    '/storefront/config',
    asyncRoute(async (_req, res) => {
      const storefrontConfig = await cmsRepo.getStorefrontConfig();
      res.json({
        data: storefrontConfig,
        source: 'backend_api',
        timestamp: new Date().toISOString(),
      });
    }),
  );

  router.get(
    '/stores',
    asyncRoute(async (_req, res) => {
      const darkStores = await cmsRepo.listDarkStores();
      res.json({
        data: darkStores,
        source: 'backend_api',
        timestamp: new Date().toISOString(),
      });
    }),
  );

  router.get(
    '/catalog/search',
    asyncRoute(async (req, res) => {
      const query = typeof req.query.q === 'string' ? req.query.q : '';
      const categoryId =
        typeof req.query.categoryId === 'string'
          ? req.query.categoryId
          : undefined;
      const products = await cmsRepo.listProducts({
        onlyPublished: true,
        categoryId,
        query,
      });
      res.json({
        data: products,
        source: 'backend_api',
        timestamp: new Date().toISOString(),
      });
    }),
  );

  router.get(
    '/coupons',
    asyncRoute(async (_req, res) => {
      const coupons = await cmsRepo.listCoupons(true);
      res.json({
        data: coupons,
        source: 'backend_api',
        timestamp: new Date().toISOString(),
      });
    }),
  );

  router.post(
    '/coupons/validate',
    asyncRoute(async (req, res) => {
      const { code, itemTotal } = ValidateCouponSchema.parse(req.body);
      const coupons = await cmsRepo.listCoupons(true);
      const found = coupons.find(
        c => c.code.toUpperCase() === code.trim().toUpperCase(),
      );
      if (!found) {
        res.json({ valid: false, message: 'Invalid or expired promo code' });
        return;
      }
      if (itemTotal < found.minOrder) {
        res.json({
          valid: false,
          message: `Add ₹${found.minOrder - itemTotal} more to apply ${found.code}`,
        });
        return;
      }
      res.json({ valid: true, coupon: found, message: `${found.code} applied!` });
    }),
  );

  router.use(optionalCustomerAuth);

  router.post(
    '/auth/otp/verify',
    asyncRoute(async (req, res) => {
      const parsed = VerifyOtpSchema.parse(req.body);
      const user = await crmRepo.upsertCustomerAuth({
        phone: parsed.phone,
        fullName: parsed.fullName,
        email: parsed.email,
        preferredHub: parsed.preferredHub,
        authProvider: parsed.authProvider,
      });
      const token = signAuthToken({
        sub: user.id,
        role: 'customer',
        phone: user.phone,
        email: user.email,
      });
      res.status(200).json({
        data: { user, verified: true, token },
        source: 'backend_api',
        timestamp: new Date().toISOString(),
      });
    }),
  );

  router.post(
    '/payments/verify',
    asyncRoute(async (req, res) => {
      const parsed = PaymentVerifySchema.parse(req.body);
      const txId =
        parsed.transactionId?.trim() ||
        `PAY-${Date.now()}-${Math.floor(100 + Math.random() * 899)}`;
      const signature = crypto
        .createHmac('sha256', ENV.JWT_SECRET)
        .update(`${txId}|${parsed.paymentMethod}|${parsed.amount}`)
        .digest('hex');

      res.json({
        data: {
          verified: true,
          transactionId: txId,
          signature,
          paymentMethod: parsed.paymentMethod,
          amount: parsed.amount,
        },
        source: 'backend_api',
        timestamp: new Date().toISOString(),
      });
    }),
  );

  router.get(
    '/account/addresses',
    asyncRoute(async (req: AuthedRequest, res) => {
      const userId = resolveScopedUserId(
        req,
        typeof req.query.userId === 'string' ? req.query.userId : undefined,
      );
      const data = await crmRepo.listAddresses(userId);
      res.json({
        data,
        source: 'backend_api',
        timestamp: new Date().toISOString(),
      });
    }),
  );

  router.post(
    '/account/addresses',
    asyncRoute(async (req: AuthedRequest, res) => {
      const parsed = AddressSchema.parse(req.body);
      const userId = resolveScopedUserId(req, parsed.userId);
      const data = await crmRepo.upsertAddress({ ...parsed, userId });
      res.status(201).json({
        data,
        source: 'backend_api',
        timestamp: new Date().toISOString(),
      });
    }),
  );

  router.delete(
    '/account/addresses/:id',
    asyncRoute(async (req: AuthedRequest, res) => {
      const userId = resolveScopedUserId(
        req,
        typeof req.query.userId === 'string' ? req.query.userId : undefined,
      );
      await crmRepo.deleteAddress(userId, paramStr(req.params.id));
      res.status(204).send();
    }),
  );

  router.get(
    '/account/wallet/transactions',
    asyncRoute(async (req: AuthedRequest, res) => {
      const userId = resolveScopedUserId(
        req,
        typeof req.query.userId === 'string' ? req.query.userId : undefined,
      );
      const data = await crmRepo.listWalletTransactions(userId);
      res.json({
        data,
        source: 'backend_api',
        timestamp: new Date().toISOString(),
      });
    }),
  );

  router.post(
    '/account/wallet/topup',
    asyncRoute(async (req: AuthedRequest, res) => {
      const parsed = WalletTopUpSchema.parse(req.body);
      const userId = resolveScopedUserId(req, parsed.userId);
      const data = await crmRepo.recordWalletTopUp({ ...parsed, userId });
      res.status(201).json({
        data,
        source: 'backend_api',
        timestamp: new Date().toISOString(),
      });
    }),
  );

  router.get(
    '/account/cart',
    asyncRoute(async (req: AuthedRequest, res) => {
      const userId = resolveScopedUserId(
        req,
        typeof req.query.userId === 'string' ? req.query.userId : undefined,
      );
      const data = await crmRepo.getUserCart(userId);
      res.json({
        data,
        source: 'backend_api',
        timestamp: new Date().toISOString(),
      });
    }),
  );

  router.put(
    '/account/cart',
    asyncRoute(async (req: AuthedRequest, res) => {
      const parsed = CartSyncSchema.parse(req.body);
      const userId = resolveScopedUserId(req, parsed.userId);
      const data = await crmRepo.replaceUserCart(userId, parsed.items);
      res.json({
        data,
        source: 'backend_api',
        timestamp: new Date().toISOString(),
      });
    }),
  );

  router.get(
    '/account/lists',
    asyncRoute(async (req: AuthedRequest, res) => {
      const userId = resolveScopedUserId(
        req,
        typeof req.query.userId === 'string' ? req.query.userId : undefined,
      );
      const data = await crmRepo.listShoppingLists(userId);
      res.json({
        data,
        source: 'backend_api',
        timestamp: new Date().toISOString(),
      });
    }),
  );

  router.post(
    '/account/lists',
    asyncRoute(async (req: AuthedRequest, res) => {
      const parsed = ShoppingListSaveSchema.parse(req.body);
      const userId = resolveScopedUserId(req, parsed.userId);
      const data = await crmRepo.upsertShoppingList({ ...parsed, userId });
      res.status(201).json({
        data,
        source: 'backend_api',
        timestamp: new Date().toISOString(),
      });
    }),
  );

  router.get(
    '/account/subscriptions',
    asyncRoute(async (req: AuthedRequest, res) => {
      const userId = resolveScopedUserId(
        req,
        typeof req.query.userId === 'string' ? req.query.userId : undefined,
      );
      const data = await crmRepo.listSubscriptions(userId);
      res.json({
        data,
        source: 'backend_api',
        timestamp: new Date().toISOString(),
      });
    }),
  );

  router.post(
    '/account/subscriptions',
    asyncRoute(async (req: AuthedRequest, res) => {
      const parsed = SubscriptionSaveSchema.parse(req.body);
      const userId = resolveScopedUserId(req, parsed.userId);
      const data = await crmRepo.upsertSubscription({ ...parsed, userId });
      res.status(201).json({
        data,
        source: 'backend_api',
        timestamp: new Date().toISOString(),
      });
    }),
  );

  router.delete(
    '/account/subscriptions/:id',
    asyncRoute(async (req: AuthedRequest, res) => {
      const userId = resolveScopedUserId(
        req,
        typeof req.query.userId === 'string' ? req.query.userId : undefined,
      );
      await crmRepo.deleteSubscription(userId, paramStr(req.params.id));
      res.status(204).send();
    }),
  );

  router.get(
    '/auth/profile/:id',
    asyncRoute(async (req: AuthedRequest, res) => {
      const targetId = resolveScopedUserId(req, paramStr(req.params.id));
      const user = await crmRepo.getCustomerProfile(targetId);
      res.json({
        data: user,
        source: 'backend_api',
        timestamp: new Date().toISOString(),
      });
    }),
  );

  router.post(
    '/account/rewards/claim',
    asyncRoute(async (req: AuthedRequest, res) => {
      const parsed = z
        .object({
          userId: z.string().min(1).default('usr-rohan'),
          rewardId: z.string().min(1),
        })
        .parse(req.body);
      const userId = resolveScopedUserId(req, parsed.userId);
      const config = await cmsRepo.getStorefrontConfig();
      const reward =
        config.dailyRewards.find(r => r.id === parsed.rewardId) ??
        config.dailyRewards[0];
      if (!reward) {
        res.status(404).json({ error: 'No reward tier configured' });
        return;
      }
      const data = await crmRepo.claimDailyReward(userId, reward);
      res.status(201).json({
        data: { ...data, reward },
        source: 'backend_api',
        timestamp: new Date().toISOString(),
      });
    }),
  );

  router.patch(
    '/auth/profile/:id',
    asyncRoute(async (req: AuthedRequest, res) => {
      const parsed = UpdateProfileSchema.parse(req.body);
      const targetId = resolveScopedUserId(req, paramStr(req.params.id));
      const user = await crmRepo.updateCustomerProfile(targetId, parsed);
      res.json({
        data: user,
        source: 'backend_api',
        timestamp: new Date().toISOString(),
      });
    }),
  );

  router.get(
    '/orders',
    asyncRoute(async (req: AuthedRequest, res) => {
      const phone =
        typeof req.query.phone === 'string' ? req.query.phone : undefined;
      const requestedUserId =
        typeof req.query.userId === 'string' ? req.query.userId : undefined;
      const userId =
        req.auth?.role === 'customer'
          ? resolveScopedUserId(req, requestedUserId)
          : requestedUserId;
      const orders = await crmRepo.listOrders({
        phone,
        userId,
        includeDetails: true,
      });
      res.json({
        data: orders,
        source: 'backend_api',
        timestamp: new Date().toISOString(),
      });
    }),
  );

  router.post(
    '/orders',
    asyncRoute(async (req: AuthedRequest, res) => {
      const parsed = PlaceOrderSchema.parse(req.body);
      const scopedUserId =
        req.auth?.role === 'customer'
          ? resolveScopedUserId(req, parsed.userId)
          : parsed.userId;
      const order = await crmRepo.createOrder({
        ...parsed,
        userId: scopedUserId,
      });
      res.status(201).json({
        data: order,
        source: 'backend_api',
        timestamp: new Date().toISOString(),
      });
    }),
  );

  router.get(
    '/orders/:id',
    asyncRoute(async (req: AuthedRequest, res) => {
      const order = await crmRepo.getOrderDetail(paramStr(req.params.id));
      assertOrderOwner(req, order.userId);
      res.json({
        data: order,
        source: 'backend_api',
        timestamp: new Date().toISOString(),
      });
    }),
  );

  router.post(
    '/orders/:id/cancel',
    asyncRoute(async (req: AuthedRequest, res) => {
      const parsed = CancelOrderSchema.parse(req.body ?? {});
      const orderId = paramStr(req.params.id);
      const existing = await crmRepo.getOrderDetail(orderId);
      assertOrderOwner(req, existing.userId);
      const order = await crmRepo.updateOrderCrm(orderId, {
        stage: 'cancelled',
        cancelReason: parsed.reason,
      });
      res.json({
        data: order,
        source: 'backend_api',
        timestamp: new Date().toISOString(),
      });
    }),
  );

  router.post(
    '/orders/:id/rate',
    asyncRoute(async (req: AuthedRequest, res) => {
      const parsed = RateOrderSchema.parse(req.body);
      const orderId = paramStr(req.params.id);
      const existing = await crmRepo.getOrderDetail(orderId);
      assertOrderOwner(req, existing.userId);
      const order = await crmRepo.rateOrder(orderId, parsed.rating);
      res.json({
        data: order,
        source: 'backend_api',
        timestamp: new Date().toISOString(),
      });
    }),
  );

  router.post(
    '/orders/:id/messages',
    asyncRoute(async (req: AuthedRequest, res) => {
      const parsed = CustomerOrderMessageSchema.parse(req.body);
      const orderId = paramStr(req.params.id);
      const existing = await crmRepo.getOrderDetail(orderId);
      assertOrderOwner(req, existing.userId);
      const order = await crmRepo.addOrderMessage(
        orderId,
        parsed.sender,
        parsed.text,
      );
      res.status(201).json({
        data: order,
        source: 'backend_api',
        timestamp: new Date().toISOString(),
      });
    }),
  );

  router.get(
    '/support/tickets',
    asyncRoute(async (_req, res) => {
      const tickets = await crmRepo.listSupportTickets();
      res.json({
        data: tickets,
        source: 'backend_api',
        timestamp: new Date().toISOString(),
      });
    }),
  );

  router.post(
    '/support/tickets',
    asyncRoute(async (req, res) => {
      const parsed = CreateTicketSchema.parse(req.body);
      const ticket = await crmRepo.createSupportTicket(parsed);
      res.status(201).json({
        data: ticket,
        source: 'backend_api',
        timestamp: new Date().toISOString(),
      });
    }),
  );

  return router;
}
