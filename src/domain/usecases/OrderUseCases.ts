import { Order } from '../entities/commerce';
import {
  BuildOrderParams,
  OrderRepository,
} from '../repositories/OrderRepository';

export class OrderUseCases {
  constructor(private readonly orderRepo: OrderRepository) {}

  getInitialOrders() {
    return this.orderRepo.getInitialOrders();
  }

  getDeliverySlots() {
    return this.orderRepo.getDeliverySlots();
  }

  listOrders() {
    return this.orderRepo.listOrders();
  }

  getPaymentOptions() {
    return this.orderRepo.getPaymentOptions();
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
