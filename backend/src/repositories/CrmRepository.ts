import crypto from 'node:crypto';
import { QueryResultRow } from 'pg';
import { DbExecutor } from '../db/pool';
import { HttpError } from '../middleware/errorHandler';
import { quickDropEvents } from '../services/eventBus';
import {
  AddressRecord,
  CartItemDto,
  CrmDashboardStats,
  CustomerSummaryRecord,
  LeadStage,
  OrderRecord,
  OrderStage,
  SalesAnalyticsReport,
  SalesLeadRecord,
  ShoppingListDto,
  SubscriptionDto,
  SupportTicketRecord,
  WalletTransactionRecord,
} from '../types/domain';

const STAGE_TELEMETRY: Record<
  OrderStage,
  { distanceKm: number; checkpoint: string; defaultEta: number }
> = {
  confirmed: {
    distanceKm: 1.8,
    checkpoint: 'Dark Store Dispatch Bay',
    defaultEta: 10,
  },
  packing: {
    distanceKm: 1.5,
    checkpoint: 'Items packed & sealed at Dark Store',
    defaultEta: 8,
  },
  assigned: {
    distanceKm: 1.1,
    checkpoint: 'Rider picked up bag · Heading out',
    defaultEta: 6,
  },
  out_for_delivery: {
    distanceKm: 0.4,
    checkpoint: 'Turning onto main road · Almost there',
    defaultEta: 3,
  },
  delivered: {
    distanceKm: 0,
    checkpoint: 'Handed over at doorstep',
    defaultEta: 0,
  },
  cancelled: {
    distanceKm: 0,
    checkpoint: 'Order cancelled',
    defaultEta: 0,
  },
};

interface OrderRow extends QueryResultRow {
  id: string;
  order_number: string;
  user_id: string | null;
  customer_name: string;
  customer_phone: string;
  hub_name: string;
  address_summary: string;
  item_total: number;
  handling_fee: number;
  delivery_fee: number;
  discount: number;
  tip: number;
  grand_total: number;
  savings: number;
  payment_method: 'upi' | 'wallet' | 'card' | 'cod';
  coupon_code: string | null;
  stage: OrderStage;
  rider_name: string;
  rider_phone: string;
  rider_rating: string;
  rider_vehicle: string | null;
  rider_distance_km: string | number;
  rider_checkpoint: string;
  otp: string;
  eta_mins: number;
  delivery_note: string | null;
  delivery_slot: string | null;
  cancel_reason: string | null;
  rating_given: number | null;
  is_gift_order?: boolean;
  gift_message?: string | null;
  created_at: Date | string;
}

interface OrderItemRow extends QueryResultRow {
  id: number;
  order_id: string;
  product_id: string;
  variant_id: string;
  name: string;
  brand: string;
  variant_label: string;
  price: number;
  mrp: number;
  quantity: number;
}

interface OrderMessageRow extends QueryResultRow {
  id: string;
  order_id: string;
  sender: 'user' | 'rider' | 'crm_agent';
  text: string;
  created_at: Date | string;
}

interface TicketRow extends QueryResultRow {
  id: string;
  order_number: string;
  customer_name: string;
  issue_type: string;
  message: string;
  status: 'Open' | 'Resolved';
  resolution_note: string | null;
  created_at: Date | string;
}

function mapOrder(row: OrderRow): OrderRecord {
  return {
    id: row.id,
    orderNumber: row.order_number,
    userId: row.user_id,
    customerName: row.customer_name,
    customerPhone: row.customer_phone,
    hubName: row.hub_name,
    addressSummary: row.address_summary,
    itemTotal: row.item_total,
    handlingFee: row.handling_fee,
    deliveryFee: row.delivery_fee,
    discount: row.discount,
    tip: row.tip,
    grandTotal: row.grand_total,
    savings: row.savings,
    paymentMethod: row.payment_method,
    couponCode: row.coupon_code,
    stage: row.stage,
    riderName: row.rider_name,
    riderPhone: row.rider_phone,
    riderRating: row.rider_rating,
    riderVehicle: row.rider_vehicle,
    riderDistanceKm: Number(row.rider_distance_km ?? 0),
    riderCheckpoint: row.rider_checkpoint,
    otp: row.otp,
    etaMins: row.eta_mins,
    deliveryNote: row.delivery_note,
    deliverySlot: row.delivery_slot,
    cancelReason: row.cancel_reason,
    ratingGiven: row.rating_given,
    isGiftOrder: Boolean(row.is_gift_order),
    giftMessage: row.gift_message ?? null,
    createdAt:
      row.created_at instanceof Date
        ? row.created_at.toISOString()
        : String(row.created_at),
  };
}

export class CrmRepository {
  constructor(private readonly db: DbExecutor) {}

  async getDashboardStats(): Promise<CrmDashboardStats> {
    const res = await this.db.query<{
      total_revenue: string;
      total_orders: string;
      live_orders: string;
      delivered_orders: string;
      cancelled_orders: string;
      open_tickets: string;
      low_stock_products: string;
      published_products: string;
      lead_pipeline_value: string;
      active_leads: string;
      avg_order_value: string;
    }>(`
      SELECT
        COALESCE((SELECT SUM(grand_total) FROM orders WHERE stage <> 'cancelled'), 0)::text AS total_revenue,
        COALESCE((SELECT COUNT(*) FROM orders), 0)::text AS total_orders,
        COALESCE((SELECT COUNT(*) FROM orders WHERE stage NOT IN ('delivered', 'cancelled')), 0)::text AS live_orders,
        COALESCE((SELECT COUNT(*) FROM orders WHERE stage = 'delivered'), 0)::text AS delivered_orders,
        COALESCE((SELECT COUNT(*) FROM orders WHERE stage = 'cancelled'), 0)::text AS cancelled_orders,
        COALESCE((SELECT COUNT(*) FROM support_tickets WHERE status = 'Open'), 0)::text AS open_tickets,
        COALESCE((SELECT COUNT(*) FROM products WHERE stock_left IS NOT NULL AND stock_left <= 5), 0)::text AS low_stock_products,
        COALESCE((SELECT COUNT(*) FROM products WHERE is_published = TRUE), 0)::text AS published_products,
        COALESCE((SELECT SUM(estimated_value) FROM sales_leads WHERE stage NOT IN ('Won', 'Lost')), 0)::text AS lead_pipeline_value,
        COALESCE((SELECT COUNT(*) FROM sales_leads WHERE stage NOT IN ('Won', 'Lost')), 0)::text AS active_leads,
        COALESCE((SELECT ROUND(AVG(grand_total)) FROM orders WHERE stage <> 'cancelled'), 0)::text AS avg_order_value
    `);

    const row = res.rows[0];
    return {
      totalRevenue: Number(row.total_revenue),
      totalOrders: Number(row.total_orders),
      liveOrders: Number(row.live_orders),
      deliveredOrders: Number(row.delivered_orders),
      cancelledOrders: Number(row.cancelled_orders),
      openTickets: Number(row.open_tickets),
      lowStockProducts: Number(row.low_stock_products),
      publishedProducts: Number(row.published_products),
      leadPipelineValue: Number(row.lead_pipeline_value ?? 0),
      activeLeads: Number(row.active_leads ?? 0),
      averageOrderValue: Number(row.avg_order_value ?? 0),
    };
  }

  async listOrders(filters?: {
    stage?: string;
    query?: string;
    phone?: string;
    userId?: string;
    includeDetails?: boolean;
  }): Promise<OrderRecord[]> {
    const clauses: string[] = [];
    const params: unknown[] = [];

    if (filters?.stage && filters.stage !== 'all') {
      if (filters.stage === 'live') {
        clauses.push(`stage NOT IN ('delivered', 'cancelled')`);
      } else {
        params.push(filters.stage);
        clauses.push(`stage = $${params.length}`);
      }
    }

    if (filters?.phone?.trim()) {
      params.push(`%${filters.phone.trim()}%`);
      clauses.push(`customer_phone ILIKE $${params.length}`);
    }

    if (filters?.userId?.trim()) {
      params.push(filters.userId.trim());
      clauses.push(`user_id = $${params.length}`);
    }

    if (filters?.query?.trim()) {
      params.push(`%${filters.query.trim()}%`);
      const idx = params.length;
      clauses.push(
        `(order_number ILIKE $${idx} OR customer_name ILIKE $${idx} OR customer_phone ILIKE $${idx} OR hub_name ILIKE $${idx})`,
      );
    }

    const where = clauses.length > 0 ? `WHERE ${clauses.join(' AND ')}` : '';
    const res = await this.db.query<OrderRow>(
      `SELECT * FROM orders ${where} ORDER BY created_at DESC`,
      params,
    );
    const orders = res.rows.map(mapOrder);

    if (filters?.includeDetails && orders.length > 0) {
      const ids = orders.map(o => o.id);
      const [itemsRes, msgRes] = await Promise.all([
        this.db.query<OrderItemRow>(
          'SELECT * FROM order_items WHERE order_id = ANY($1) ORDER BY id ASC',
          [ids],
        ),
        this.db.query<OrderMessageRow>(
          'SELECT * FROM order_messages WHERE order_id = ANY($1) ORDER BY created_at ASC',
          [ids],
        ),
      ]);
      const itemsByOrder = new Map<string, OrderRecord['items']>();
      for (const i of itemsRes.rows) {
        const list = itemsByOrder.get(i.order_id) ?? [];
        list.push({
          id: Number(i.id),
          productId: i.product_id,
          variantId: i.variant_id,
          name: i.name,
          brand: i.brand,
          variantLabel: i.variant_label,
          price: i.price,
          mrp: i.mrp,
          quantity: i.quantity,
        });
        itemsByOrder.set(i.order_id, list);
      }
      const msgsByOrder = new Map<string, OrderRecord['messages']>();
      for (const m of msgRes.rows) {
        const list = msgsByOrder.get(m.order_id) ?? [];
        list.push({
          id: m.id,
          sender: m.sender,
          text: m.text,
          createdAt:
            m.created_at instanceof Date
              ? m.created_at.toISOString()
              : String(m.created_at),
        });
        msgsByOrder.set(m.order_id, list);
      }
      for (const order of orders) {
        order.items = itemsByOrder.get(order.id) ?? [];
        order.messages = msgsByOrder.get(order.id) ?? [];
      }
    }

    return orders;
  }

  async getOrderDetail(orderId: string): Promise<OrderRecord> {
    const [orderRes, itemsRes, msgRes] = await Promise.all([
      this.db.query<OrderRow>('SELECT * FROM orders WHERE id = $1', [orderId]),
      this.db.query<OrderItemRow>(
        'SELECT * FROM order_items WHERE order_id = $1 ORDER BY id ASC',
        [orderId],
      ),
      this.db.query<OrderMessageRow>(
        'SELECT * FROM order_messages WHERE order_id = $1 ORDER BY created_at ASC',
        [orderId],
      ),
    ]);

    if (orderRes.rows.length === 0) {
      throw new HttpError(404, `Order ${orderId} not found`, 'NOT_FOUND');
    }

    const order = mapOrder(orderRes.rows[0]);
    order.items = itemsRes.rows.map(i => ({
      id: Number(i.id),
      productId: i.product_id,
      variantId: i.variant_id,
      name: i.name,
      brand: i.brand,
      variantLabel: i.variant_label,
      price: i.price,
      mrp: i.mrp,
      quantity: i.quantity,
    }));
    order.messages = msgRes.rows.map(m => ({
      id: m.id,
      sender: m.sender,
      text: m.text,
      createdAt:
        m.created_at instanceof Date
          ? m.created_at.toISOString()
          : String(m.created_at),
    }));
    return order;
  }

  async createOrder(input: {
    userId?: string;
    customerName: string;
    customerPhone: string;
    hubName: string;
    addressSummary: string;
    paymentMethod: 'upi' | 'wallet' | 'card' | 'cod';
    couponCode?: string | null;
    tip?: number;
    deliveryNote?: string;
    deliverySlot?: string;
    noCarryBag?: boolean;
    redeemCoins?: boolean;
    isGiftOrder?: boolean;
    giftMessage?: string;
    items: { productId: string; variantId: string; quantity: number }[];
  }): Promise<OrderRecord> {
    return this.db.withTransaction(async client => {
      let itemTotal = 0;
      let mrpTotal = 0;
      const resolvedItems: {
        productId: string;
        variantId: string;
        name: string;
        brand: string;
        variantLabel: string;
        price: number;
        mrp: number;
        quantity: number;
      }[] = [];

      for (const reqItem of input.items) {
        const res = await client.query<{
          product_id: string;
          name: string;
          brand: string;
          stock_left: number | null;
          variant_id: string;
          label: string;
          price: number;
          mrp: number;
        }>(
          `SELECT p.id AS product_id, p.name, p.brand, p.stock_left,
                  v.id AS variant_id, v.label, v.price, v.mrp
           FROM products p
           JOIN product_variants v ON v.product_id = p.id
           WHERE p.id = $1 AND v.id = $2
           FOR UPDATE OF p`,
          [reqItem.productId, reqItem.variantId],
        );
        if (res.rows.length === 0) {
          throw new HttpError(
            404,
            `Product variant ${reqItem.productId}/${reqItem.variantId} not found`,
            'NOT_FOUND',
          );
        }
        const row = res.rows[0];
        if (row.stock_left !== null && row.stock_left < reqItem.quantity) {
          throw new HttpError(
            409,
            `Insufficient stock for ${row.name} (${row.stock_left} left)`,
            'INSUFFICIENT_STOCK',
          );
        }

        if (row.stock_left !== null) {
          await client.query(
            'UPDATE products SET stock_left = GREATEST(0, stock_left - $1), updated_at = NOW() WHERE id = $2',
            [reqItem.quantity, row.product_id],
          );
        }

        itemTotal += row.price * reqItem.quantity;
        mrpTotal += row.mrp * reqItem.quantity;
        resolvedItems.push({
          productId: row.product_id,
          variantId: row.variant_id,
          name: row.name,
          brand: row.brand,
          variantLabel: row.label,
          price: row.price,
          mrp: row.mrp,
          quantity: reqItem.quantity,
        });
      }

      const storeRes = await client.query<{
        is_open: boolean;
        surge_fee: number;
      }>(
        'SELECT is_open, surge_fee FROM dark_stores WHERE name ILIKE $1 LIMIT 1',
        [`%${input.hubName.split(',')[0].trim()}%`],
      );
      const hubConfig = storeRes.rows[0];
      if (hubConfig && !hubConfig.is_open) {
        throw new HttpError(
          409,
          `${input.hubName} is temporarily closed for restocking`,
          'STORE_CLOSED',
        );
      }

      const pricingRes = await client.query<{ value: Record<string, unknown> }>(
        `SELECT value FROM app_storefront_config WHERE key = 'pricing' LIMIT 1`,
      );
      const pricingCfg = pricingRes.rows[0]?.value ?? {};
      const handlingFee = Number(pricingCfg.handlingFee ?? 4);
      const carryBagFee = Number(pricingCfg.carryBagFee ?? 5);
      const baseDeliveryFee = Number(pricingCfg.baseDeliveryFee ?? 25);
      const freeDeliveryThreshold = Number(pricingCfg.freeDeliveryThreshold ?? 199);
      const passFreeDeliveryThreshold = Number(
        pricingCfg.passFreeDeliveryThreshold ?? 99,
      );

      let userRow: {
        wallet_balance: number;
        loyalty_coins: number;
        is_pass_member: boolean;
      } | null = null;
      if (input.userId) {
        const uRes = await client.query<{
          wallet_balance: number;
          loyalty_coins: number;
          is_pass_member: boolean;
        }>(
          'SELECT wallet_balance, loyalty_coins, is_pass_member FROM users WHERE id = $1 FOR UPDATE',
          [input.userId],
        );
        userRow = uRes.rows[0] ?? null;
      }

      const surgeFee = hubConfig?.surge_fee ?? 0;
      const bagFee = input.noCarryBag ? 0 : carryBagFee;
      const freeThreshold = userRow?.is_pass_member
        ? passFreeDeliveryThreshold
        : freeDeliveryThreshold;
      const deliveryFee = itemTotal >= freeThreshold ? 0 : baseDeliveryFee;
      const tip = input.tip ?? 0;
      let couponDiscount = 0;

      if (input.couponCode?.trim()) {
        const couponRes = await client.query<{
          min_order: number;
          discount_type: 'flat' | 'percent';
          discount_value: number;
          max_discount: number | null;
        }>(
          'SELECT min_order, discount_type, discount_value, max_discount FROM coupons WHERE code = $1 AND is_active = TRUE',
          [input.couponCode.trim().toUpperCase()],
        );
        const c = couponRes.rows[0];
        if (c && itemTotal >= c.min_order) {
          couponDiscount =
            c.discount_type === 'flat'
              ? c.discount_value
              : Math.min(
                  Math.round((itemTotal * c.discount_value) / 100),
                  c.max_discount ?? Number.MAX_SAFE_INTEGER,
                );
        }
      }

      const coinsDiscount =
        input.redeemCoins && userRow && userRow.loyalty_coins > 0
          ? Math.min(userRow.loyalty_coins, 30, Math.floor(itemTotal * 0.2))
          : 0;
      const discount = couponDiscount + coinsDiscount;

      const grandTotal = Math.max(
        0,
        itemTotal + handlingFee + bagFee + surgeFee + deliveryFee + tip - discount,
      );
      const savings =
        Math.max(0, mrpTotal - itemTotal) +
        (deliveryFee === 0 ? baseDeliveryFee : 0) +
        (input.noCarryBag ? carryBagFee : 0) +
        discount;
      const coinsEarned = Math.max(2, Math.floor(grandTotal / 40));

      const orderId = `ord-${crypto.randomUUID().slice(0, 12)}`;
      const orderNumber = `QD-${Math.floor(10000 + Math.random() * 89999)}`;
      const otp = String(Math.floor(1000 + Math.random() * 9000));

      if (input.paymentMethod === 'wallet' && input.userId && userRow) {
        if (userRow.wallet_balance < grandTotal) {
          throw new HttpError(
            409,
            `Insufficient QuickDrop Cash (₹${userRow.wallet_balance} available, ₹${grandTotal} needed)`,
            'INSUFFICIENT_WALLET',
          );
        }
        await client.query(
          'UPDATE users SET wallet_balance = wallet_balance - $1 WHERE id = $2',
          [grandTotal, input.userId],
        );
        await client.query(
          `INSERT INTO wallet_transactions (id, user_id, title, subtitle, amount, tx_type)
           VALUES ($1,$2,$3,$4,$5,'debit')`,
          [
            `wtx-${crypto.randomUUID().slice(0, 10)}`,
            input.userId,
            `Order #${orderNumber} Paid`,
            'QuickDrop Wallet checkout',
            grandTotal,
          ],
        );
      }

      if (input.userId && userRow) {
        await client.query(
          'UPDATE users SET loyalty_coins = GREATEST(0, loyalty_coins - $1 + $2) WHERE id = $3',
          [coinsDiscount, coinsEarned, input.userId],
        );
      }

      await client.query(
        `INSERT INTO orders (
           id, order_number, user_id, customer_name, customer_phone, hub_name, address_summary,
           item_total, handling_fee, delivery_fee, discount, tip, grand_total, savings,
           payment_method, coupon_code, stage, otp, eta_mins, delivery_note, delivery_slot,
           is_gift_order, gift_message
         ) VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14,$15,$16,'confirmed',$17,10,$18,$19,$20,$21)`,
        [
          orderId,
          orderNumber,
          input.userId ?? null,
          input.customerName,
          input.customerPhone,
          input.hubName,
          input.addressSummary,
          itemTotal,
          handlingFee,
          deliveryFee,
          discount,
          tip,
          grandTotal,
          savings,
          input.paymentMethod,
          input.couponCode ?? null,
          otp,
          input.deliveryNote ?? null,
          input.deliverySlot ?? '⚡ Instant (10 mins)',
          Boolean(input.isGiftOrder),
          input.isGiftOrder ? input.giftMessage?.trim() || null : null,
        ],
      );

      for (const item of resolvedItems) {
        await client.query(
          `INSERT INTO order_items (order_id, product_id, variant_id, name, brand, variant_label, price, mrp, quantity)
           VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9)`,
          [
            orderId,
            item.productId,
            item.variantId,
            item.name,
            item.brand,
            item.variantLabel,
            item.price,
            item.mrp,
            item.quantity,
          ],
        );
      }

      return orderId;
    })
      .then(orderId => this.getOrderDetail(orderId))
      .then(order => {
        quickDropEvents.emitAdmin({
          type: 'order_created',
          orderId: order.id,
          orderNumber: order.orderNumber,
          stage: order.stage,
          timestamp: new Date().toISOString(),
        });
        return order;
      });
  }

  async updateOrderCrm(
    orderId: string,
    patch: {
      stage?: OrderStage;
      riderName?: string;
      riderPhone?: string;
      etaMins?: number;
      riderCheckpoint?: string;
      cancelReason?: string;
    },
  ): Promise<OrderRecord> {
    await this.db.withTransaction(async client => {
      const currentRes = await client.query<OrderRow>(
        'SELECT * FROM orders WHERE id = $1',
        [orderId],
      );
      if (currentRes.rows.length === 0) {
        throw new HttpError(404, `Order ${orderId} not found`, 'NOT_FOUND');
      }
      const current = currentRes.rows[0];
      const nextStage = patch.stage ?? current.stage;

      // Restore product stock & refund prepaid orders atomically when transitioning into cancelled state
      if (nextStage === 'cancelled' && current.stage !== 'cancelled') {
        const itemsRes = await client.query<{
          product_id: string;
          quantity: number;
        }>('SELECT product_id, quantity FROM order_items WHERE order_id = $1', [
          orderId,
        ]);
        for (const item of itemsRes.rows) {
          await client.query(
            'UPDATE products SET stock_left = stock_left + $1, updated_at = NOW() WHERE id = $2 AND stock_left IS NOT NULL',
            [item.quantity, item.product_id],
          );
        }
        if (current.user_id && current.payment_method !== 'cod' && current.grand_total > 0) {
          await client.query(
            'UPDATE users SET wallet_balance = wallet_balance + $1 WHERE id = $2',
            [current.grand_total, current.user_id],
          );
          await client.query(
            `INSERT INTO wallet_transactions (id, user_id, title, subtitle, amount, tx_type)
             VALUES ($1,$2,$3,$4,$5,'credit')`,
            [
              `wtx-${crypto.randomUUID().slice(0, 10)}`,
              current.user_id,
              `Refund for #${current.order_number}`,
              'Instant cancellation refund to QuickDrop Cash',
              current.grand_total,
            ],
          );
        }
      }

      const telemetry = STAGE_TELEMETRY[nextStage];
      const nextEta =
        patch.etaMins ??
        (patch.stage ? telemetry.defaultEta : current.eta_mins);
      const nextCheckpoint =
        patch.riderCheckpoint ??
        (patch.stage ? telemetry.checkpoint : current.rider_checkpoint);
      const nextDist = patch.stage
        ? telemetry.distanceKm
        : Number(current.rider_distance_km);

      await client.query(
        `UPDATE orders
         SET stage = $1,
             rider_name = $2,
             rider_phone = $3,
             eta_mins = $4,
             rider_checkpoint = $5,
             rider_distance_km = $6,
             cancel_reason = COALESCE($7, cancel_reason),
             updated_at = NOW()
         WHERE id = $8`,
        [
          nextStage,
          patch.riderName ?? current.rider_name,
          patch.riderPhone ?? current.rider_phone,
          nextEta,
          nextCheckpoint,
          nextDist,
          patch.cancelReason ?? null,
          orderId,
        ],
      );
    });

    const updated = await this.getOrderDetail(orderId);
    quickDropEvents.emitAdmin({
      type: 'order_updated',
      orderId: updated.id,
      orderNumber: updated.orderNumber,
      stage: updated.stage,
      etaMins: updated.etaMins,
      timestamp: new Date().toISOString(),
    });
    return updated;
  }

  async addOrderMessage(
    orderId: string,
    sender: 'user' | 'rider' | 'crm_agent',
    text: string,
  ) {
    const id = `msg-${Date.now()}`;
    await this.db.query(
      `INSERT INTO order_messages (id, order_id, sender, text)
       VALUES ($1, $2, $3, $4)`,
      [id, orderId, sender, text.trim()],
    );
    const updated = await this.getOrderDetail(orderId);
    quickDropEvents.emitAdmin({
      type: 'order_message',
      orderId: updated.id,
      sender,
      text: text.trim(),
      timestamp: new Date().toISOString(),
    });
    return updated;
  }

  async rateOrder(orderId: string, rating: number): Promise<OrderRecord> {
    const res = await this.db.query<{ id: string }>(
      `UPDATE orders SET rating_given = $1, updated_at = NOW() WHERE id = $2 RETURNING id`,
      [rating, orderId],
    );
    if (res.rows.length === 0) {
      throw new HttpError(404, `Order ${orderId} not found`, 'NOT_FOUND');
    }
    return this.getOrderDetail(orderId);
  }

  async upsertCustomerAuth(input: {
    id?: string;
    phone: string;
    fullName?: string;
    email?: string;
    preferredHub?: string;
    authProvider?: string;
  }): Promise<CustomerSummaryRecord> {
    const phone = input.phone.trim();
    const id = input.id?.trim() || `usr-${phone.replace(/\D/g, '').slice(-8) || Date.now()}`;
    const res = await this.db.query<{
      id: string;
      full_name: string;
      phone: string;
      email: string;
      wallet_balance: number;
      loyalty_coins: number;
      is_pass_member: boolean;
      preferred_hub: string | null;
    }>(
      `INSERT INTO users (id, full_name, phone, email, preferred_hub, auth_provider)
       VALUES ($1, $2, $3, $4, $5, $6)
       ON CONFLICT (phone) DO UPDATE SET
         full_name = COALESCE(NULLIF($2, ''), users.full_name),
         email = COALESCE(NULLIF($4, ''), users.email),
         preferred_hub = COALESCE($5, users.preferred_hub)
       RETURNING id, full_name, phone, email, wallet_balance, loyalty_coins, is_pass_member, preferred_hub`,
      [
        id,
        input.fullName?.trim() || 'QuickDrop Shopper',
        phone,
        input.email?.trim() || `${phone}@quickdrop.in`,
        input.preferredHub ?? 'Indiranagar Dark Store',
        input.authProvider ?? 'mobile',
      ],
    );
    const r = res.rows[0];
    return {
      id: r.id,
      fullName: r.full_name,
      phone: r.phone,
      email: r.email,
      walletBalance: r.wallet_balance,
      loyaltyCoins: r.loyalty_coins,
      isPassMember: r.is_pass_member,
      preferredHub: r.preferred_hub,
      orderCount: 0,
      totalSpent: 0,
    };
  }

  async getCustomerProfile(userId: string): Promise<CustomerSummaryRecord> {
    const res = await this.db.query<{
      id: string;
      full_name: string;
      phone: string;
      email: string;
      wallet_balance: number;
      loyalty_coins: number;
      is_pass_member: boolean;
      preferred_hub: string | null;
      order_count: string;
      total_spent: string;
    }>(
      `SELECT u.*,
              COUNT(o.id)::text AS order_count,
              COALESCE(SUM(CASE WHEN o.stage <> 'cancelled' THEN o.grand_total ELSE 0 END), 0)::text AS total_spent
       FROM users u
       LEFT JOIN orders o ON o.user_id = u.id
       WHERE u.id = $1
       GROUP BY u.id`,
      [userId],
    );
    if (res.rows.length === 0) {
      throw new HttpError(404, `Customer ${userId} not found`, 'NOT_FOUND');
    }
    const r = res.rows[0];
    return {
      id: r.id,
      fullName: r.full_name,
      phone: r.phone,
      email: r.email,
      walletBalance: r.wallet_balance,
      loyaltyCoins: r.loyalty_coins,
      isPassMember: r.is_pass_member,
      preferredHub: r.preferred_hub,
      orderCount: Number(r.order_count),
      totalSpent: Number(r.total_spent),
    };
  }

  async claimDailyReward(
    userId: string,
    reward: { id: string; title: string; type: 'cash' | 'coins'; amount: number },
  ): Promise<{ walletBalance: number; loyaltyCoins: number; transaction?: WalletTransactionRecord }> {
    return this.db.withTransaction(async client => {
      const cashDelta = reward.type === 'cash' ? reward.amount : 0;
      const coinDelta = reward.type === 'coins' ? reward.amount : 0;
      const userRes = await client.query<{ wallet_balance: number; loyalty_coins: number }>(
        `UPDATE users
         SET wallet_balance = wallet_balance + $1,
             loyalty_coins = loyalty_coins + $2
         WHERE id = $3
         RETURNING wallet_balance, loyalty_coins`,
        [cashDelta, coinDelta, userId],
      );
      if (userRes.rows.length === 0) {
        throw new HttpError(404, `Customer ${userId} not found`, 'NOT_FOUND');
      }
      let transaction: WalletTransactionRecord | undefined;
      if (cashDelta > 0) {
        const txRes = await client.query<{
          id: string;
          user_id: string;
          title: string;
          subtitle: string;
          amount: number;
          tx_type: 'credit' | 'debit';
          created_at: Date | string;
        }>(
          `INSERT INTO wallet_transactions (id, user_id, title, subtitle, amount, tx_type)
           VALUES ($1,$2,$3,$4,$5,'credit') RETURNING *`,
          [
            `wtx-rew-${Date.now()}`,
            userId,
            `Daily Drop: ${reward.title}`,
            'Mystery box reward credited',
            cashDelta,
          ],
        );
        const r = txRes.rows[0];
        transaction = {
          id: r.id,
          userId: r.user_id,
          title: r.title,
          subtitle: r.subtitle,
          amount: r.amount,
          type: r.tx_type,
          createdAt:
            r.created_at instanceof Date ? r.created_at.toISOString() : String(r.created_at),
        };
      }
      return {
        walletBalance: userRes.rows[0].wallet_balance,
        loyaltyCoins: userRes.rows[0].loyalty_coins,
        transaction,
      };
    });
  }

  async updateCustomerProfile(
    userId: string,
    patch: {
      fullName?: string;
      email?: string;
      preferredHub?: string;
      isPassMember?: boolean;
      walletDelta?: number;
      loyaltyDelta?: number;
    },
  ): Promise<CustomerSummaryRecord> {
    const res = await this.db.query<{
      id: string;
      full_name: string;
      phone: string;
      email: string;
      wallet_balance: number;
      loyalty_coins: number;
      is_pass_member: boolean;
      preferred_hub: string | null;
    }>(
      `UPDATE users
       SET full_name = COALESCE($1, full_name),
           email = COALESCE($2, email),
           preferred_hub = COALESCE($3, preferred_hub),
           is_pass_member = COALESCE($4, is_pass_member),
           wallet_balance = GREATEST(0, wallet_balance + COALESCE($5, 0)),
           loyalty_coins = GREATEST(0, loyalty_coins + COALESCE($6, 0))
       WHERE id = $7
       RETURNING id, full_name, phone, email, wallet_balance, loyalty_coins, is_pass_member, preferred_hub`,
      [
        patch.fullName ?? null,
        patch.email ?? null,
        patch.preferredHub ?? null,
        patch.isPassMember ?? null,
        patch.walletDelta ?? 0,
        patch.loyaltyDelta ?? 0,
        userId,
      ],
    );
    if (res.rows.length === 0) {
      throw new HttpError(404, `Customer ${userId} not found`, 'NOT_FOUND');
    }
    const r = res.rows[0];
    return {
      id: r.id,
      fullName: r.full_name,
      phone: r.phone,
      email: r.email,
      walletBalance: r.wallet_balance,
      loyaltyCoins: r.loyalty_coins,
      isPassMember: r.is_pass_member,
      preferredHub: r.preferred_hub,
      orderCount: 0,
      totalSpent: 0,
    };
  }

  async listCustomers(): Promise<CustomerSummaryRecord[]> {
    const res = await this.db.query<{
      id: string;
      full_name: string;
      phone: string;
      email: string;
      wallet_balance: number;
      loyalty_coins: number;
      is_pass_member: boolean;
      preferred_hub: string | null;
      order_count: string;
      total_spent: string;
    }>(`
      SELECT u.*,
             COUNT(o.id)::text AS order_count,
             COALESCE(SUM(CASE WHEN o.stage <> 'cancelled' THEN o.grand_total ELSE 0 END), 0)::text AS total_spent
      FROM users u
      LEFT JOIN orders o ON o.user_id = u.id
      GROUP BY u.id
      ORDER BY total_spent DESC, u.created_at DESC
    `);

    return res.rows.map(r => ({
      id: r.id,
      fullName: r.full_name,
      phone: r.phone,
      email: r.email,
      walletBalance: r.wallet_balance,
      loyaltyCoins: r.loyalty_coins,
      isPassMember: r.is_pass_member,
      preferredHub: r.preferred_hub,
      orderCount: Number(r.order_count),
      totalSpent: Number(r.total_spent),
    }));
  }

  async listSupportTickets(status?: string): Promise<SupportTicketRecord[]> {
    const sql =
      status && status !== 'all'
        ? 'SELECT * FROM support_tickets WHERE status = $1 ORDER BY created_at DESC'
        : 'SELECT * FROM support_tickets ORDER BY created_at DESC';
    const res = await this.db.query<TicketRow>(
      sql,
      status && status !== 'all' ? [status] : undefined,
    );
    return res.rows.map(r => ({
      id: r.id,
      orderNumber: r.order_number,
      customerName: r.customer_name,
      issueType: r.issue_type,
      message: r.message,
      status: r.status,
      resolutionNote: r.resolution_note,
      createdAt:
        r.created_at instanceof Date
          ? r.created_at.toISOString()
          : String(r.created_at),
    }));
  }

  async createSupportTicket(input: {
    orderNumber: string;
    customerName?: string;
    issueType: string;
    message: string;
  }): Promise<SupportTicketRecord> {
    const id = `QD-SUP-${Math.floor(1000 + Math.random() * 9000)}`;
    const res = await this.db.query<TicketRow>(
      `INSERT INTO support_tickets (id, order_number, customer_name, issue_type, message, status)
       VALUES ($1,$2,$3,$4,$5,'Open') RETURNING *`,
      [
        id,
        input.orderNumber,
        input.customerName ?? 'QuickDrop Customer',
        input.issueType,
        input.message,
      ],
    );
    const r = res.rows[0];
    const created: SupportTicketRecord = {
      id: r.id,
      orderNumber: r.order_number,
      customerName: r.customer_name,
      issueType: r.issue_type,
      message: r.message,
      status: r.status,
      resolutionNote: r.resolution_note,
      createdAt:
        r.created_at instanceof Date
          ? r.created_at.toISOString()
          : String(r.created_at),
    };
    quickDropEvents.emitAdmin({
      type: 'ticket_created',
      ticketId: created.id,
      orderNumber: created.orderNumber,
      timestamp: new Date().toISOString(),
    });
    return created;
  }

  async resolveSupportTicket(
    ticketId: string,
    resolutionNote: string,
  ): Promise<SupportTicketRecord> {
    const res = await this.db.query<TicketRow>(
      `UPDATE support_tickets
       SET status = 'Resolved', resolution_note = $1, updated_at = NOW()
       WHERE id = $2 RETURNING *`,
      [resolutionNote.trim() || 'Resolved by CRM support agent', ticketId],
    );
    if (res.rows.length === 0) {
      throw new HttpError(404, `Ticket ${ticketId} not found`, 'NOT_FOUND');
    }
    const r = res.rows[0];
    const resolved: SupportTicketRecord = {
      id: r.id,
      orderNumber: r.order_number,
      customerName: r.customer_name,
      issueType: r.issue_type,
      message: r.message,
      status: r.status,
      resolutionNote: r.resolution_note,
      createdAt:
        r.created_at instanceof Date
          ? r.created_at.toISOString()
          : String(r.created_at),
    };
    quickDropEvents.emitAdmin({
      type: 'ticket_resolved',
      ticketId: resolved.id,
      timestamp: new Date().toISOString(),
    });
    return resolved;
  }

  async listAddresses(userId: string): Promise<AddressRecord[]> {
    const res = await this.db.query<{
      id: string;
      user_id: string;
      label: 'Home' | 'Work' | 'Other';
      flat_details: string;
      landmark: string | null;
      area: string;
      eta_mins: number;
      is_default: boolean;
    }>(
      'SELECT * FROM user_addresses WHERE user_id = $1 ORDER BY is_default DESC, created_at DESC',
      [userId],
    );
    return res.rows.map(r => ({
      id: r.id,
      userId: r.user_id,
      label: r.label,
      flatDetails: r.flat_details,
      landmark: r.landmark,
      area: r.area,
      etaMins: r.eta_mins,
      isDefault: r.is_default,
    }));
  }

  async upsertAddress(input: AddressRecord): Promise<AddressRecord> {
    if (input.isDefault) {
      await this.db.query(
        'UPDATE user_addresses SET is_default = FALSE WHERE user_id = $1',
        [input.userId],
      );
    }
    const res = await this.db.query<{
      id: string;
      user_id: string;
      label: 'Home' | 'Work' | 'Other';
      flat_details: string;
      landmark: string | null;
      area: string;
      eta_mins: number;
      is_default: boolean;
    }>(
      `INSERT INTO user_addresses (id, user_id, label, flat_details, landmark, area, eta_mins, is_default)
       VALUES ($1,$2,$3,$4,$5,$6,$7,$8)
       ON CONFLICT (id) DO UPDATE SET
         label = EXCLUDED.label,
         flat_details = EXCLUDED.flat_details,
         landmark = EXCLUDED.landmark,
         area = EXCLUDED.area,
         eta_mins = EXCLUDED.eta_mins,
         is_default = EXCLUDED.is_default
       RETURNING *`,
      [
        input.id,
        input.userId,
        input.label,
        input.flatDetails,
        input.landmark ?? null,
        input.area,
        input.etaMins,
        input.isDefault,
      ],
    );
    const r = res.rows[0];
    return {
      id: r.id,
      userId: r.user_id,
      label: r.label,
      flatDetails: r.flat_details,
      landmark: r.landmark,
      area: r.area,
      etaMins: r.eta_mins,
      isDefault: r.is_default,
    };
  }

  async deleteAddress(userId: string, addressId: string): Promise<void> {
    await this.db.query(
      'DELETE FROM user_addresses WHERE id = $1 AND user_id = $2',
      [addressId, userId],
    );
  }

  async listWalletTransactions(userId: string): Promise<WalletTransactionRecord[]> {
    const res = await this.db.query<{
      id: string;
      user_id: string;
      title: string;
      subtitle: string;
      amount: number;
      tx_type: 'credit' | 'debit';
      created_at: Date | string;
    }>(
      'SELECT * FROM wallet_transactions WHERE user_id = $1 ORDER BY created_at DESC LIMIT 30',
      [userId],
    );
    return res.rows.map(r => ({
      id: r.id,
      userId: r.user_id,
      title: r.title,
      subtitle: r.subtitle,
      amount: r.amount,
      type: r.tx_type,
      createdAt:
        r.created_at instanceof Date
          ? r.created_at.toISOString()
          : String(r.created_at),
    }));
  }

  async recordWalletTopUp(input: {
    userId: string;
    amount: number;
    title?: string;
    subtitle?: string;
  }): Promise<{ walletBalance: number; transaction: WalletTransactionRecord }> {
    return this.db.withTransaction(async client => {
      const userRes = await client.query<{ wallet_balance: number }>(
        `UPDATE users SET wallet_balance = GREATEST(0, wallet_balance + $1)
         WHERE id = $2 RETURNING wallet_balance`,
        [input.amount, input.userId],
      );
      if (userRes.rows.length === 0) {
        throw new HttpError(404, `User ${input.userId} not found`, 'NOT_FOUND');
      }
      const txId = `wtx-${Date.now()}`;
      const txRes = await client.query<{
        id: string;
        user_id: string;
        title: string;
        subtitle: string;
        amount: number;
        tx_type: 'credit' | 'debit';
        created_at: Date | string;
      }>(
        `INSERT INTO wallet_transactions (id, user_id, title, subtitle, amount, tx_type)
         VALUES ($1,$2,$3,$4,$5,'credit') RETURNING *`,
        [
          txId,
          input.userId,
          input.title ?? `Added ₹${input.amount} to QuickDrop Cash`,
          input.subtitle ?? 'Verified UPI top-up',
          input.amount,
        ],
      );
      const r = txRes.rows[0];
      return {
        walletBalance: userRes.rows[0].wallet_balance,
        transaction: {
          id: r.id,
          userId: r.user_id,
          title: r.title,
          subtitle: r.subtitle,
          amount: r.amount,
          type: r.tx_type,
          createdAt:
            r.created_at instanceof Date
              ? r.created_at.toISOString()
              : String(r.created_at),
        },
      };
    });
  }

  async getUserCart(userId: string): Promise<CartItemDto[]> {
    const res = await this.db.query<{
      product_id: string;
      variant_id: string;
      quantity: number;
    }>(
      'SELECT product_id, variant_id, quantity FROM user_cart_items WHERE user_id = $1 ORDER BY updated_at ASC',
      [userId],
    );
    return res.rows.map(r => ({
      productId: r.product_id,
      variantId: r.variant_id,
      quantity: r.quantity,
    }));
  }

  async replaceUserCart(
    userId: string,
    items: CartItemDto[],
  ): Promise<CartItemDto[]> {
    return this.db.withTransaction(async client => {
      await client.query('DELETE FROM user_cart_items WHERE user_id = $1', [
        userId,
      ]);
      for (const item of items) {
        if (item.quantity > 0) {
          await client.query(
            `INSERT INTO user_cart_items (user_id, product_id, variant_id, quantity, updated_at)
             VALUES ($1,$2,$3,$4,NOW())`,
            [userId, item.productId, item.variantId, item.quantity],
          );
        }
      }
      return items.filter(i => i.quantity > 0);
    });
  }

  async listShoppingLists(userId: string): Promise<ShoppingListDto[]> {
    const res = await this.db.query<{
      id: string;
      user_id: string;
      title: string;
      emoji: string;
      subtitle: string;
      items: CartItemDto[];
    }>(
      'SELECT * FROM user_shopping_lists WHERE user_id = $1 ORDER BY created_at DESC',
      [userId],
    );
    return res.rows.map(r => ({
      id: r.id,
      userId: r.user_id,
      title: r.title,
      emoji: r.emoji,
      subtitle: r.subtitle,
      items: Array.isArray(r.items) ? r.items : [],
    }));
  }

  async upsertShoppingList(input: ShoppingListDto): Promise<ShoppingListDto> {
    const res = await this.db.query<{
      id: string;
      user_id: string;
      title: string;
      emoji: string;
      subtitle: string;
      items: CartItemDto[];
    }>(
      `INSERT INTO user_shopping_lists (id, user_id, title, emoji, subtitle, items)
       VALUES ($1,$2,$3,$4,$5,$6::jsonb)
       ON CONFLICT (id) DO UPDATE SET
         title = EXCLUDED.title,
         emoji = EXCLUDED.emoji,
         subtitle = EXCLUDED.subtitle,
         items = EXCLUDED.items
       RETURNING *`,
      [
        input.id,
        input.userId,
        input.title,
        input.emoji,
        input.subtitle,
        JSON.stringify(input.items),
      ],
    );
    const r = res.rows[0];
    return {
      id: r.id,
      userId: r.user_id,
      title: r.title,
      emoji: r.emoji,
      subtitle: r.subtitle,
      items: Array.isArray(r.items) ? r.items : [],
    };
  }

  async listSubscriptions(userId: string): Promise<SubscriptionDto[]> {
    const res = await this.db.query<{
      id: string;
      user_id: string;
      product_id: string;
      variant_id: string;
      frequency: 'Daily' | 'Alternate Days' | 'Weekends';
      slot_label: string;
      paused: boolean;
      next_delivery: string;
    }>(
      'SELECT * FROM user_subscriptions WHERE user_id = $1 ORDER BY created_at DESC',
      [userId],
    );
    return res.rows.map(r => ({
      id: r.id,
      userId: r.user_id,
      productId: r.product_id,
      variantId: r.variant_id,
      frequency: r.frequency,
      slotLabel: r.slot_label,
      paused: r.paused,
      nextDelivery: r.next_delivery,
    }));
  }

  async upsertSubscription(input: SubscriptionDto): Promise<SubscriptionDto> {
    const res = await this.db.query<{
      id: string;
      user_id: string;
      product_id: string;
      variant_id: string;
      frequency: 'Daily' | 'Alternate Days' | 'Weekends';
      slot_label: string;
      paused: boolean;
      next_delivery: string;
    }>(
      `INSERT INTO user_subscriptions (id, user_id, product_id, variant_id, frequency, slot_label, paused, next_delivery)
       VALUES ($1,$2,$3,$4,$5,$6,$7,$8)
       ON CONFLICT (id) DO UPDATE SET
         frequency = EXCLUDED.frequency,
         slot_label = EXCLUDED.slot_label,
         paused = EXCLUDED.paused,
         next_delivery = EXCLUDED.next_delivery
       RETURNING *`,
      [
        input.id,
        input.userId,
        input.productId,
        input.variantId,
        input.frequency,
        input.slotLabel,
        input.paused,
        input.nextDelivery,
      ],
    );
    const r = res.rows[0];
    return {
      id: r.id,
      userId: r.user_id,
      productId: r.product_id,
      variantId: r.variant_id,
      frequency: r.frequency,
      slotLabel: r.slot_label,
      paused: r.paused,
      nextDelivery: r.next_delivery,
    };
  }

  async deleteSubscription(userId: string, subId: string): Promise<void> {
    await this.db.query(
      'DELETE FROM user_subscriptions WHERE id = $1 AND user_id = $2',
      [subId, userId],
    );
  }

  async listLeads(filters?: {
    stage?: string;
    query?: string;
  }): Promise<SalesLeadRecord[]> {
    const clauses: string[] = [];
    const params: unknown[] = [];

    if (filters?.stage && filters.stage !== 'all') {
      params.push(filters.stage);
      clauses.push(`stage = $${params.length}`);
    }
    if (filters?.query?.trim()) {
      params.push(`%${filters.query.trim()}%`);
      const idx = params.length;
      clauses.push(
        `(name ILIKE $${idx} OR company ILIKE $${idx} OR phone ILIKE $${idx} OR email ILIKE $${idx} OR lead_source ILIKE $${idx})`,
      );
    }

    const where = clauses.length > 0 ? `WHERE ${clauses.join(' AND ')}` : '';
    const res = await this.db.query<{
      id: string;
      name: string;
      phone: string;
      email: string;
      company: string;
      lead_source: string;
      stage: LeadStage;
      estimated_value: number;
      assigned_to: string;
      notes: string;
      next_follow_up: string | null;
      created_at: Date | string;
      updated_at: Date | string;
    }>(`SELECT * FROM sales_leads ${where} ORDER BY updated_at DESC`, params);

    return res.rows.map(r => ({
      id: r.id,
      name: r.name,
      phone: r.phone,
      email: r.email,
      company: r.company,
      leadSource: r.lead_source,
      stage: r.stage,
      estimatedValue: r.estimated_value,
      assignedTo: r.assigned_to,
      notes: r.notes,
      nextFollowUp: r.next_follow_up,
      createdAt:
        r.created_at instanceof Date
          ? r.created_at.toISOString()
          : String(r.created_at),
      updatedAt:
        r.updated_at instanceof Date
          ? r.updated_at.toISOString()
          : String(r.updated_at),
    }));
  }

  async saveLead(input: {
    id: string;
    name: string;
    phone?: string;
    email?: string;
    company?: string;
    leadSource?: string;
    stage: LeadStage;
    estimatedValue?: number;
    assignedTo?: string;
    notes?: string;
    nextFollowUp?: string | null;
  }): Promise<SalesLeadRecord> {
    const res = await this.db.query<{
      id: string;
      name: string;
      phone: string;
      email: string;
      company: string;
      lead_source: string;
      stage: LeadStage;
      estimated_value: number;
      assigned_to: string;
      notes: string;
      next_follow_up: string | null;
      created_at: Date | string;
      updated_at: Date | string;
    }>(
      `INSERT INTO sales_leads (id, name, phone, email, company, lead_source, stage, estimated_value, assigned_to, notes, next_follow_up, updated_at)
       VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,NOW())
       ON CONFLICT (id) DO UPDATE SET
         name = EXCLUDED.name,
         phone = EXCLUDED.phone,
         email = EXCLUDED.email,
         company = EXCLUDED.company,
         lead_source = EXCLUDED.lead_source,
         stage = EXCLUDED.stage,
         estimated_value = EXCLUDED.estimated_value,
         assigned_to = EXCLUDED.assigned_to,
         notes = EXCLUDED.notes,
         next_follow_up = EXCLUDED.next_follow_up,
         updated_at = NOW()
       RETURNING *`,
      [
        input.id,
        input.name.trim(),
        input.phone ?? '',
        input.email ?? '',
        input.company ?? '',
        input.leadSource ?? 'App Inquiry',
        input.stage,
        input.estimatedValue ?? 0,
        input.assignedTo ?? 'Sales Ops',
        input.notes ?? '',
        input.nextFollowUp ?? null,
      ],
    );
    const r = res.rows[0];
    const lead: SalesLeadRecord = {
      id: r.id,
      name: r.name,
      phone: r.phone,
      email: r.email,
      company: r.company,
      leadSource: r.lead_source,
      stage: r.stage,
      estimatedValue: r.estimated_value,
      assignedTo: r.assigned_to,
      notes: r.notes,
      nextFollowUp: r.next_follow_up,
      createdAt:
        r.created_at instanceof Date
          ? r.created_at.toISOString()
          : String(r.created_at),
      updatedAt:
        r.updated_at instanceof Date
          ? r.updated_at.toISOString()
          : String(r.updated_at),
    };
    quickDropEvents.emitAdmin({
      type: 'catalog_updated',
      entity: 'category',
      id: lead.id,
      timestamp: new Date().toISOString(),
    });
    return lead;
  }

  async deleteLead(leadId: string): Promise<void> {
    const res = await this.db.query('DELETE FROM sales_leads WHERE id = $1', [
      leadId,
    ]);
    if ((res.rowCount ?? 0) === 0) {
      throw new HttpError(404, `Lead ${leadId} not found`, 'NOT_FOUND');
    }
  }

  async getSalesAnalytics(): Promise<SalesAnalyticsReport> {
    const [orderStatsRes, paymentRes, hubRes, topProdRes, leadsRes] =
      await Promise.all([
        this.db.query<{
          total_orders: string;
          cancelled_orders: string;
          avg_order_value: string;
        }>(`
          SELECT
            COUNT(*)::text AS total_orders,
            COUNT(*) FILTER (WHERE stage = 'cancelled')::text AS cancelled_orders,
            COALESCE(ROUND(AVG(grand_total) FILTER (WHERE stage <> 'cancelled')), 0)::text AS avg_order_value
          FROM orders
        `),
        this.db.query<{
          payment_method: string;
          order_count: string;
          revenue: string;
        }>(`
          SELECT payment_method,
                 COUNT(*)::text AS order_count,
                 COALESCE(SUM(grand_total), 0)::text AS revenue
          FROM orders
          WHERE stage <> 'cancelled'
          GROUP BY payment_method
          ORDER BY revenue DESC
        `),
        this.db.query<{
          hub_name: string;
          order_count: string;
          revenue: string;
        }>(`
          SELECT hub_name,
                 COUNT(*)::text AS order_count,
                 COALESCE(SUM(grand_total), 0)::text AS revenue
          FROM orders
          WHERE stage <> 'cancelled'
          GROUP BY hub_name
          ORDER BY revenue DESC
        `),
        this.db.query<{
          name: string;
          brand: string;
          units_sold: string;
          revenue: string;
        }>(`
          SELECT oi.name, oi.brand,
                 SUM(oi.quantity)::text AS units_sold,
                 SUM(oi.price * oi.quantity)::text AS revenue
          FROM order_items oi
          JOIN orders o ON o.id = oi.order_id
          WHERE o.stage <> 'cancelled'
          GROUP BY oi.name, oi.brand
          ORDER BY revenue DESC
          LIMIT 6
        `),
        this.db.query<{
          stage: LeadStage;
          count: string;
          value: string;
        }>(`
          SELECT stage,
                 COUNT(*)::text AS count,
                 COALESCE(SUM(estimated_value), 0)::text AS value
          FROM sales_leads
          GROUP BY stage
        `),
      ]);

    const os = orderStatsRes.rows[0] ?? {
      total_orders: '0',
      cancelled_orders: '0',
      avg_order_value: '0',
    };
    const totalOrders = Number(os.total_orders);
    const cancelledOrders = Number(os.cancelled_orders);

    const leadFunnel = leadsRes.rows.map(r => ({
      stage: r.stage,
      count: Number(r.count),
      value: Number(r.value),
    }));
    const leadPipelineValue = leadFunnel
      .filter(f => f.stage !== 'Won' && f.stage !== 'Lost')
      .reduce((sum, f) => sum + f.value, 0);
    const wonLeadsValue = leadFunnel
      .filter(f => f.stage === 'Won')
      .reduce((sum, f) => sum + f.value, 0);
    const totalLeads = leadFunnel.reduce((sum, f) => sum + f.count, 0);

    return {
      averageOrderValue: Number(os.avg_order_value),
      cancellationRate:
        totalOrders > 0 ? Math.round((cancelledOrders / totalOrders) * 100) : 0,
      leadPipelineValue,
      wonLeadsValue,
      totalLeads,
      paymentBreakdown: paymentRes.rows.map(r => ({
        method: r.payment_method,
        orderCount: Number(r.order_count),
        revenue: Number(r.revenue),
      })),
      hubBreakdown: hubRes.rows.map(r => ({
        hubName: r.hub_name,
        orderCount: Number(r.order_count),
        revenue: Number(r.revenue),
      })),
      topProducts: topProdRes.rows.map(r => ({
        name: r.name,
        brand: r.brand,
        unitsSold: Number(r.units_sold),
        revenue: Number(r.revenue),
      })),
      leadFunnel,
    };
  }
}
