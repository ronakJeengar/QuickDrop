import { Order } from '../entities/commerce';
import {
  BuildOrderParams,
  OrderRepository,
} from '../repositories/OrderRepository';

export class OrderUseCases {
  constructor(private readonly orderRepo: OrderRepository) {}

  listOrders(filters?: { phone?: string; userId?: string }) {
    return this.orderRepo.listOrders(filters);
  }

  getPaymentOptions() {
    return this.orderRepo.getPaymentOptions();
  }

  getDeliverySlots() {
    return this.orderRepo.getDeliverySlots();
  }

  placeOrderFromCart(params: BuildOrderParams) {
    return this.orderRepo.buildOrderFromCart(params);
  }

  advanceOrderStage(order: Order) {
    return this.orderRepo.getNextOrderStage(order);
  }

  getRiderAutoReply(message: string) {
    return this.orderRepo.generateRiderReply(message);
  }
}
