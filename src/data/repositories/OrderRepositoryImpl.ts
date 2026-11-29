import { NetworkError } from '../../core/errors/AppError';
import { AsyncResult, errResult, okResult } from '../../core/types/Result';
import {
  DeliverySlotOption,
  Order,
  OrderItemSnapshot,
  OrderStage,
  PaymentOption,
} from '../../domain/entities/commerce';
import {
  BuildOrderParams,
  OrderRepository,
} from '../../domain/repositories/OrderRepository';
import { OrderRemoteDataSource } from '../datasources/RemoteDataSources';
import { OrderMapper } from '../models/OrderModel';

export const DOMAIN_ORDER_STAGE_SEQUENCE: OrderStage[] = [
  'confirmed',
  'packing',
  'assigned',
  'out_for_delivery',
  'delivered',
];

export const DOMAIN_ORDER_STAGE_TELEMETRY: Record<
  OrderStage,
  { distanceKm: number; checkpoint: string }
> = {
  confirmed: {
    distanceKm: 1.8,
    checkpoint: 'Dark Store Dispatch Bay',
  },
  packing: {
    distanceKm: 1.5,
    checkpoint: 'Items packed & sealed at Dark Store',
  },
  assigned: {
    distanceKm: 1.1,
    checkpoint: 'Rider picked up bag · Heading out',
  },
  out_for_delivery: {
    distanceKm: 0.4,
    checkpoint: 'Turning onto 100 Feet Road · Almost there',
  },
  delivered: {
    distanceKm: 0,
    checkpoint: 'Handed over at your doorstep',
  },
  cancelled: {
    distanceKm: 0,
    checkpoint: 'Order cancelled',
  },
};

export class OrderRepositoryImpl implements OrderRepository {
  constructor(private readonly remoteDataSource: OrderRemoteDataSource) {}

  async listOrders(filters?: {
    phone?: string;
    userId?: string;
  }): AsyncResult<Order[]> {
    try {
      const raw = await this.remoteDataSource.fetchOrders(filters);
      return okResult(raw.map(OrderMapper.toOrderEntity), 'backend_api');
    } catch (err) {
      return errResult(
        new NetworkError(
          err instanceof Error ? err.message : 'Failed to fetch orders',
        ),
        'backend_api',
      );
    }
  }

  async getPaymentOptions(): AsyncResult<PaymentOption[]> {
    try {
      const options = await this.remoteDataSource.fetchPaymentOptions();
      return okResult(options, 'backend_api');
    } catch (err) {
      return errResult(
        new NetworkError(
          err instanceof Error ? err.message : 'Failed to fetch payment options',
        ),
        'backend_api',
      );
    }
  }

  async getDeliverySlots(): AsyncResult<DeliverySlotOption[]> {
    try {
      const slots = await this.remoteDataSource.fetchDeliverySlots();
      return okResult(slots, 'backend_api');
    } catch (err) {
      return errResult(
        new NetworkError(
          err instanceof Error ? err.message : 'Failed to fetch delivery slots',
        ),
        'backend_api',
      );
    }
  }

  buildOrderFromCart(params: BuildOrderParams): Order {
    const productById = new Map(params.products.map(p => [p.id, p]));
    const snapshots: OrderItemSnapshot[] = [];
    for (const item of params.cartItems) {
      const product = productById.get(item.productId);
      const variant = product?.variants.find(v => v.id === item.variantId);
      if (!product || !variant) {
        continue;
      }
      snapshots.push({
        productId: product.id,
        variantId: variant.id,
        name: product.name,
        brand: product.brand,
        emoji: product.emoji,
        variantLabel: variant.label,
        price: variant.price,
        mrp: variant.mrp,
        quantity: item.quantity,
      });
    }

    const randomNum = Math.floor(85000 + Math.random() * 14000);
    const areaTitle = params.address.area.split(',')[0] || 'Central';
    return {
      id: `ord-${Date.now()}`,
      orderNumber: `QD-${randomNum}`,
      createdAt: 'Just now',
      hubName: `${areaTitle} Dark Store`,
      addressSummary: `${params.address.label} · ${params.address.flatDetails}, ${params.address.area}`,
      items: snapshots,
      itemTotal: params.totals.itemTotal,
      handlingFee: params.totals.handlingFee,
      deliveryFee: params.totals.deliveryFee,
      discount: params.totals.couponDiscount,
      tip: params.totals.tip,
      grandTotal: params.totals.grandTotal,
      savings: params.totals.totalSavings,
      paymentMethod: params.paymentMethod,
      couponCode: params.couponCode ?? undefined,
      stage: 'confirmed',
      riderName: 'Vikram K.',
      riderPhone: '+91 98112 34560',
      riderRating: '4.9',
      riderVehicle: 'EV Scooter · KA-03-EV-4829',
      riderDistanceKm: 1.8,
      riderCheckpoint: `${areaTitle} Dark Store Dispatch Bay`,
      riderMessages: [
        {
          id: `rmsg-init-${Date.now()}`,
          sender: 'rider',
          text: 'Hi! I am Vikram, your QuickDrop delivery partner. I will pick up your order as soon as packing finishes.',
          time: 'Just now',
        },
      ],
      otp: String(Math.floor(1000 + Math.random() * 9000)),
      etaMins: params.address.etaMins,
      deliveryNote: params.deliveryNote?.trim() || undefined,
      deliverySlot: params.deliverySlot ?? '⚡ Instant (10 mins)',
      coinsDiscount: params.totals.coinsDiscount || undefined,
      coinsEarned: params.totals.coinsEarned,
      freeGiftTitle: params.totals.unlockedGift?.title,
      isGiftOrder: params.isGiftOrder || undefined,
      giftMessage:
        params.isGiftOrder && params.giftMessage?.trim()
          ? params.giftMessage.trim()
          : undefined,
    };
  }

  getNextOrderStage(order: Order): Order {
    if (order.stage === 'cancelled') {
      return order;
    }
    const idx = DOMAIN_ORDER_STAGE_SEQUENCE.indexOf(order.stage);
    if (idx === -1 || idx >= DOMAIN_ORDER_STAGE_SEQUENCE.length - 1) {
      return order;
    }
    const nextStage = DOMAIN_ORDER_STAGE_SEQUENCE[idx + 1];
    const nextEta =
      nextStage === 'delivered' ? 0 : Math.max(2, order.etaMins - 3);
    const telemetry = DOMAIN_ORDER_STAGE_TELEMETRY[nextStage];
    return {
      ...order,
      stage: nextStage,
      etaMins: nextEta,
      riderDistanceKm: telemetry.distanceKm,
      riderCheckpoint: telemetry.checkpoint,
    };
  }

  generateRiderReply(userMessage: string): string {
    const lower = userMessage.trim().toLowerCase();
    if (lower.includes('gate') || lower.includes('call')) {
      return 'Sure! I will call you as soon as I reach the gate.';
    }
    if (lower.includes('security')) {
      return 'Got it, I can hand it over at the security desk.';
    }
    if (lower.includes('bell')) {
      return 'Noted — I will not ring the doorbell.';
    }
    return 'Got your note! Moving fast toward your location.';
  }
}
