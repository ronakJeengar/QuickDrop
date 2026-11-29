import {
  DELIVERY_SLOTS,
  INITIAL_ORDERS,
  PAYMENT_OPTIONS,
} from '../mockCatalog';
import {
  DeliverySlotModel,
  OrderModel,
  PaymentOptionModel,
} from '../models';
import { OrderRemoteDataSource } from './RemoteDataSources';

export class DummyOrderRemoteDataSource implements OrderRemoteDataSource {
  async fetchOrders(): Promise<OrderModel[]> {
    return this.getSeedOrders();
  }

  async fetchPaymentOptions(): Promise<PaymentOptionModel[]> {
    return PAYMENT_OPTIONS;
  }

  getSeedOrders(): OrderModel[] {
    return INITIAL_ORDERS;
  }

  getSeedDeliverySlots(): DeliverySlotModel[] {
    return DELIVERY_SLOTS;
  }
}
