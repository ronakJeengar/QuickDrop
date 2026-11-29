import {
  DeliverySlotOption,
  Order,
  OrderItemSnapshot,
  PaymentOption,
} from '../../domain/entities/commerce';

export interface OrderItemModel extends OrderItemSnapshot {}

export interface OrderModel extends Order {
  syncVersion?: number;
}

export interface PaymentOptionModel extends PaymentOption {}

export interface DeliverySlotModel extends DeliverySlotOption {}

export const OrderMapper = {
  toOrderEntity(model: OrderModel): Order {
    return {
      ...model,
      items: model.items.map(item => ({ ...item })),
      riderMessages: model.riderMessages?.map(msg => ({ ...msg })),
    };
  },

  toOrderModel(entity: Order): OrderModel {
    return {
      ...entity,
      items: entity.items.map(item => ({ ...item })),
      riderMessages: entity.riderMessages?.map(msg => ({ ...msg })),
      syncVersion: 1,
    };
  },
};
