import { Router } from 'express';
import { z } from 'zod';
import { asyncRoute, paramStr } from '../middleware/errorHandler';
import { CmsRepository } from '../repositories/CmsRepository';
import { CrmRepository } from '../repositories/CrmRepository';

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
      const [categories, banners, products] = await Promise.all([
        cmsRepo.listCategories(true),
        cmsRepo.listBanners(true),
        cmsRepo.listProducts({ onlyPublished: true }),
      ]);
      res.json({
        data: { categories, banners, products },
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

  router.post(
    '/orders',
    asyncRoute(async (req, res) => {
      const parsed = PlaceOrderSchema.parse(req.body);
      const order = await crmRepo.createOrder(parsed);
      res.status(201).json({
        data: order,
        source: 'backend_api',
        timestamp: new Date().toISOString(),
      });
    }),
  );

  router.get(
    '/orders/:id',
    asyncRoute(async (req, res) => {
      const order = await crmRepo.getOrderDetail(paramStr(req.params.id));
      res.json({
        data: order,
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
