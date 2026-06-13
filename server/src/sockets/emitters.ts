import { getIO } from './index';
import {
  KDSOrderPayload,
  OrderStatusPayload,
  ItemStatusPayload,
  TableStatusPayload,
  SessionClosedPayload
} from './types';

export const socketEmitters = {
  emitOrderNew: (order: KDSOrderPayload) => {
    const io = getIO();
    if (io) {
      io.to('kds').emit('order:new', order);
    }
  },

  emitOrderStatusUpdated: (payload: OrderStatusPayload) => {
    const io = getIO();
    if (io) {
      io.to('kds').emit('order:status_updated', payload);
      io.to(`pos:${payload.tableId}`).emit('order:status_updated', payload);
    }
  },

  emitItemStatusUpdated: (payload: ItemStatusPayload) => {
    const io = getIO();
    if (io) {
      io.to('kds').emit('item:status_updated', payload);
    }
  },

  emitTableStatusUpdated: (payload: TableStatusPayload) => {
    const io = getIO();
    if (io) {
      io.emit('table:status_updated', payload);
    }
  },

  emitSessionClosed: (payload: SessionClosedPayload) => {
    const io = getIO();
    if (io) {
      io.to(`session:${payload.sessionId}`).emit('session:closed', payload);
    }
  }
};
