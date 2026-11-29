import { EventEmitter } from 'node:events';

export type QuickDropRealtimeEvent =
  | { type: 'catalog_updated'; entity: 'product' | 'category' | 'banner' | 'coupon'; id?: string; timestamp: string }
  | { type: 'order_created'; orderId: string; orderNumber: string; stage: string; timestamp: string }
  | { type: 'order_updated'; orderId: string; orderNumber: string; stage: string; etaMins: number; timestamp: string }
  | { type: 'order_message'; orderId: string; sender: string; text: string; timestamp: string }
  | { type: 'ticket_created'; ticketId: string; orderNumber: string; timestamp: string }
  | { type: 'ticket_resolved'; ticketId: string; timestamp: string };

class QuickDropEventBus extends EventEmitter {
  emitAdmin(event: QuickDropRealtimeEvent): void {
    this.emit('admin_event', event);
    if ('orderId' in event && event.orderId) {
      this.emit(`order:${event.orderId}`, event);
    }
  }
}

export const quickDropEvents = new QuickDropEventBus();
quickDropEvents.setMaxListeners(100);
