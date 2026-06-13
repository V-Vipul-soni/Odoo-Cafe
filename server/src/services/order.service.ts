import { prisma } from '../utils/prisma';
import { socketEmitters } from '../sockets/emitters';
import { OrderStatus, KdsItemStatus, Prisma } from '@prisma/client';
import { couponService } from './coupon.service';
import { sessionService } from './session.service';

export const computeOrderTotals = (items: { unitPrice: number, quantity: number, taxRate: number }[], discountTotal: number = 0) => {
  let subtotal = 0;
  let taxTotal = 0;

  for (const item of items) {
    const itemTotal = item.unitPrice * item.quantity;
    subtotal += itemTotal;
    taxTotal += (itemTotal * item.taxRate) / 100;
  }

  // Ensure 2 decimal precision
  subtotal = parseFloat(subtotal.toFixed(2));
  taxTotal = parseFloat(taxTotal.toFixed(2));
  let grandTotal = parseFloat((subtotal + taxTotal - discountTotal).toFixed(2));
  if (grandTotal < 0) grandTotal = 0;

  return { subtotal, taxTotal, grandTotal };
};

// Extremely simple inline self-test
if (process.env.NODE_ENV !== 'production') {
  const result = computeOrderTotals([{ unitPrice: 100, quantity: 2, taxRate: 5 }], 10);
  if (result.subtotal !== 200 || result.taxTotal !== 10 || result.grandTotal !== 200) {
    console.error('computeOrderTotals failed self-test!', result);
  }
}

const enforceValidStateTransition = (from: OrderStatus, to: OrderStatus) => {
  const validMap: Record<OrderStatus, OrderStatus[]> = {
    DRAFT: ['SENT_TO_KITCHEN', 'CANCELLED'],
    SENT_TO_KITCHEN: ['PREPARING', 'CANCELLED'],
    PREPARING: ['READY'],
    READY: ['PAID'],
    PAID: [],
    CANCELLED: []
  };

  if (!validMap[from].includes(to)) {
    throw new Error(`Invalid status transition from ${from} to ${to}`);
  }
};

export const orderService = {
  createOrder: async (data: { tableId: string, sessionId: string, customerId?: string, createdByUserId: string, items: { productId: string, quantity: number }[] }) => {
    // 1. Verify session
    const session = await sessionService.getCurrentSession();
    if (!session || session.id !== data.sessionId) {
      throw new Error('Session is not OPEN or does not match current session');
    }

    // 2. Verify table
    const table = await prisma.table.findUnique({ where: { id: data.tableId } });
    if (!table || table.status !== 'AVAILABLE') throw new Error('Table is not AVAILABLE');

    // 3. Fetch products and check active
    const productIds = data.items.map(i => i.productId);
    const products = await prisma.product.findMany({ where: { id: { in: productIds } } });
    
    if (products.length !== productIds.length) throw new Error('One or more products are invalid');
    if (products.some(p => !p.isActive)) throw new Error('One or more products are inactive');

    // Map prices
    const itemDataWithPrices = data.items.map(reqItem => {
      const product = products.find(p => p.id === reqItem.productId)!;
      return {
        productId: product.id,
        quantity: reqItem.quantity,
        unitPrice: parseFloat(product.price.toString()),
        taxRate: parseFloat(product.taxRate.toString())
      };
    });

    const { subtotal, taxTotal, grandTotal } = computeOrderTotals(itemDataWithPrices, 0);

    // 4 & 5. Prisma Transaction
    const newOrder = await prisma.$transaction(async (tx) => {
      // Lock/Update table
      await tx.table.update({
        where: { id: data.tableId },
        data: { status: 'OCCUPIED' }
      });

      // Create Order
      return tx.order.create({
        data: {
          sessionId: data.sessionId,
          tableId: data.tableId,
          customerId: data.customerId,
          createdByUserId: data.createdByUserId,
          status: 'DRAFT',
          subtotal,
          taxTotal,
          discountTotal: 0,
          grandTotal,
          items: {
            create: itemDataWithPrices.map(item => ({
              productId: item.productId,
              quantity: item.quantity,
              unitPrice: item.unitPrice,
              kdsStatus: 'PENDING'
            }))
          }
        },
        include: { items: true, table: true }
      });
    });

    // 7. Emit Socket
    socketEmitters.emitTableStatusUpdated({ tableId: data.tableId, status: 'OCCUPIED', currentOrderId: newOrder.id });

    console.log(`[ORDER] ${newOrder.id} CREATED`);
    return newOrder;
  },

  updateOrderItems: async (orderId: string, items: { productId: string, quantity: number }[]) => {
    const order = await prisma.order.findUnique({ where: { id: orderId }, include: { coupon: true } });
    if (!order) throw new Error('Order not found');
    if (order.status !== 'DRAFT') throw new Error('Cannot update items unless order is in DRAFT status');

    // Fetch products
    const productIds = items.map(i => i.productId);
    const products = await prisma.product.findMany({ where: { id: { in: productIds } } });
    
    const itemDataWithPrices = items.map(reqItem => {
      const product = products.find(p => p.id === reqItem.productId)!;
      return {
        productId: product.id,
        quantity: reqItem.quantity,
        unitPrice: parseFloat(product.price.toString()),
        taxRate: parseFloat(product.taxRate.toString())
      };
    });

    // First pass to get subtotal before discount
    const initialTotals = computeOrderTotals(itemDataWithPrices, 0);
    let activeDiscountTotal = 0;
    
    // Dynamically recalculate active coupon if it exists
    if (order.coupon) {
      const val = await couponService.validateCoupon(order.coupon.code, initialTotals.subtotal);
      if (val.valid && val.discountAmount) {
        activeDiscountTotal = val.discountAmount;
      }
    }

    const { subtotal, taxTotal, grandTotal } = computeOrderTotals(itemDataWithPrices, activeDiscountTotal);

    const updatedOrder = await prisma.$transaction(async (tx) => {
      await tx.orderItem.deleteMany({ where: { orderId } });
      return tx.order.update({
        where: { id: orderId },
        data: {
          subtotal, taxTotal, discountTotal: activeDiscountTotal, grandTotal,
          items: {
            create: itemDataWithPrices.map(item => ({
              productId: item.productId,
              quantity: item.quantity,
              unitPrice: item.unitPrice,
              kdsStatus: 'PENDING'
            }))
          }
        },
        include: { items: true }
      });
    });

    return updatedOrder;
  },

  sendToKitchen: async (orderId: string) => {
    const order = await prisma.order.findUnique({ where: { id: orderId } });
    if (!order) throw new Error('Order not found');
    enforceValidStateTransition(order.status, 'SENT_TO_KITCHEN');

    const updated = await prisma.order.update({
      where: { id: orderId },
      data: { status: 'SENT_TO_KITCHEN' },
      include: { table: { include: { floor: true } }, items: { include: { product: true } } }
    });

    console.log(`[ORDER] ${orderId} ${order.status} -> SENT_TO_KITCHEN`);
    
    socketEmitters.emitOrderNew({
      orderId: updated.id,
      orderNumber: updated.id.substring(0, 8),
      tableNumber: updated.table.number.toString(),
      floorName: updated.table.floor.name,
      items: updated.items.map(i => ({
        id: i.id,
        productName: i.product.name,
        quantity: i.quantity,
        kdsStatus: i.kdsStatus
      })),
      status: updated.status,
      createdAt: updated.createdAt
    });
    
    socketEmitters.emitOrderStatusUpdated({ orderId, tableId: updated.tableId, status: 'SENT_TO_KITCHEN', updatedAt: updated.updatedAt });

    return updated;
  },

  updateOrderStatus: async (orderId: string, status: OrderStatus) => {
    const order = await prisma.order.findUnique({ where: { id: orderId } });
    if (!order) throw new Error('Order not found');
    if (order.status === 'PAID') throw new Error('Cannot modify a PAID order');
    
    enforceValidStateTransition(order.status, status);

    const updated = await prisma.order.update({
      where: { id: orderId },
      data: { status }
    });

    console.log(`[ORDER] ${orderId} ${order.status} -> ${status}`);
    socketEmitters.emitOrderStatusUpdated({ orderId, tableId: updated.tableId, status, updatedAt: updated.updatedAt });
    return updated;
  },

  updateItemStatus: async (orderId: string, itemId: string, kdsStatus: KdsItemStatus) => {
    const order = await prisma.order.findUnique({ where: { id: orderId } });
    if (!order) throw new Error('Order not found');
    if (order.status === 'PAID') throw new Error('Cannot modify a PAID order');

    const updatedItem = await prisma.orderItem.update({
      where: { id: itemId, orderId },
      data: { kdsStatus }
    });

    socketEmitters.emitItemStatusUpdated({ orderId, itemId, kdsStatus });

    // Auto-advance logic
    const allItems = await prisma.orderItem.findMany({ where: { orderId } });
    const allDone = allItems.length > 0 && allItems.every(i => i.kdsStatus === 'DONE');
    const anyStarted = allItems.some(i => i.kdsStatus === 'PREPARING' || i.kdsStatus === 'DONE');

    if (order.status === 'SENT_TO_KITCHEN' && anyStarted) {
      const updatedOrder = await prisma.order.update({
        where: { id: orderId },
        data: { status: 'PREPARING' }
      });
      console.log(`[ORDER] ${orderId} AUTO ADVANCED TO PREPARING`);
      socketEmitters.emitOrderStatusUpdated({ orderId, tableId: order.tableId, status: 'PREPARING', updatedAt: updatedOrder.updatedAt });
    } else if (order.status === 'PREPARING' && allDone) {
      const updatedOrder = await prisma.order.update({
        where: { id: orderId },
        data: { status: 'READY' }
      });
      console.log(`[ORDER] ${orderId} AUTO ADVANCED TO READY`);
      socketEmitters.emitOrderStatusUpdated({ orderId, tableId: order.tableId, status: 'READY', updatedAt: updatedOrder.updatedAt });
    }

    return updatedItem;
  },

  applyOrderCoupon: async (orderId: string, code: string) => {
    const order = await prisma.order.findUnique({ where: { id: orderId } });
    if (!order) throw new Error('Order not found');
    if (order.status === 'PAID') throw new Error('Cannot modify a PAID order');

    const subtotal = parseFloat(order.subtotal.toString());
    const taxTotal = parseFloat(order.taxTotal.toString());

    if (!code) {
      // Remove coupon
      const newGrandTotal = Math.max(0, subtotal + taxTotal);
      return prisma.order.update({
        where: { id: orderId },
        data: { couponId: null, discountTotal: 0, grandTotal: newGrandTotal }
      });
    }

    const validation = await couponService.validateCoupon(code, subtotal);
    if (!validation.valid) {
      throw new Error(validation.reason || 'Invalid coupon');
    }

    const newGrandTotal = parseFloat(Math.max(0, subtotal + taxTotal - validation.discountAmount!).toFixed(2));

    return prisma.order.update({
      where: { id: orderId },
      data: {
        couponId: validation.couponId,
        discountTotal: validation.discountAmount,
        grandTotal: newGrandTotal
      }
    });
  },

  listKdsOrders: async () => {
    return prisma.order.findMany({
      where: {
        status: { in: ['SENT_TO_KITCHEN', 'PREPARING', 'READY'] }
      },
      include: {
        items: { include: { product: true } },
        table: { include: { floor: true } }
      },
      orderBy: { createdAt: 'asc' }
    });
  },

  listOrders: async (filters: { sessionId?: string, status?: OrderStatus, tableId?: string }) => {
    return prisma.order.findMany({
      where: filters,
      include: { items: { include: { product: { include: { category: true } } } }, table: true, payment: true, coupon: true, createdBy: { select: { name: true } } },
      orderBy: { createdAt: 'desc' }
    });
  },

  getOrder: async (id: string) => {
    return prisma.order.findUnique({
      where: { id },
      include: { 
        items: { include: { product: { include: { category: true } } } }, 
        customer: true, 
        payment: true, 
        table: true, 
        session: true,
        coupon: true,
        createdBy: { select: { name: true } }
      }
    });
  },

  cancelOrder: async (orderId: string) => {
    const order = await prisma.order.findUnique({ where: { id: orderId } });
    if (!order) throw new Error('Order not found');
    enforceValidStateTransition(order.status, 'CANCELLED');

    const updatedOrder = await prisma.$transaction(async (tx) => {
      const ord = await tx.order.update({
        where: { id: orderId },
        data: { status: 'CANCELLED' }
      });
      await tx.table.update({
        where: { id: ord.tableId },
        data: { status: 'AVAILABLE' }
      });
      return ord;
    });

    console.log(`[ORDER] ${orderId} ${order.status} -> CANCELLED`);
    socketEmitters.emitOrderStatusUpdated({ orderId, tableId: updatedOrder.tableId, status: 'CANCELLED', updatedAt: updatedOrder.updatedAt });
    socketEmitters.emitTableStatusUpdated({ tableId: updatedOrder.tableId, status: 'AVAILABLE' });
    return updatedOrder;
  }
};
