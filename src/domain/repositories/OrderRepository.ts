import { AsyncResult } from '../../core/types/Result';
import {
  Address,
  CartItem,
  CartTotals,
  DeliverySlotOption,
  Order,
  PaymentMethodId,
  PaymentOption,
  Product,
} from '../entities/commerce';

export interface BuildOrderParams {
  cartItems: CartItem[];
  products: Product[];
  address: Address;
  totals: CartTotals;
  paymentMethod: PaymentMethodId;
  couponCode: string | null;
  deliveryNote?: string;
  deliverySlot?: string;
  isGiftOrder?: boolean;
  giftMessage?: string;
}

export interface OrderRepository {
  listOrders(): AsyncResult<Order[]>;
  getInitialOrders(): Order[];
  getPaymentOptions(): AsyncResult<PaymentOption[]>;
  getDeliverySlots(): DeliverySlotOption[];
  buildOrderFromCart(params: BuildOrderParams): Order;
  getNextOrderStage(order: Order): Order;
  generateRiderReply(userMessage: string): string;
}
