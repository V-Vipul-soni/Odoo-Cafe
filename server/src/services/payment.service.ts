import { PaymentMethodType, OrderStatus, TableStatus, Prisma } from '@prisma/client';
import { paymentRepository } from '../repositories/payment.repository';
import { socketEmitters } from '../sockets/emitters';
import { buildUpiPayload } from '../utils/qrGenerator';
import { prisma } from '../utils/prisma';

export const paymentService = {
  getPaymentMethods: async () => {
    return paymentRepository.findAllPaymentMethods();
  },

  updatePaymentMethod: async (type: PaymentMethodType, data: { isEnabled: boolean; upiId?: string }) => {
    if (type === PaymentMethodType.UPI && data.isEnabled && !data.upiId) {
      throw new Error('UPI ID is required to enable UPI payments');
    }
    return paymentRepository.updatePaymentMethod(type, data);
  },

  generateUpiPayload: async (orderId: string) => {
    const order = await prisma.order.findUnique({ where: { id: orderId } });
    if (!order) throw new Error('Order not found');

    const method = await paymentRepository.findPaymentMethodByType(PaymentMethodType.UPI);
    if (!method || !method.isEnabled || !method.upiId) {
      throw new Error('UPI payments are not configured or disabled');
    }

    const payload = buildUpiPayload(method.upiId, order.grandTotal.toNumber(), 'CafePOS Merchant');
    return { payload };
  },

  processPayment: async (data: { orderId: string; paymentMethodType: PaymentMethodType; amountPaid?: number; referenceNumber?: string }) => {
    const { orderId, paymentMethodType, amountPaid, referenceNumber } = data;

    const order = await prisma.order.findUnique({ where: { id: orderId } });
    if (!order) throw new Error('Order not found');

    if (order.status !== OrderStatus.SENT_TO_KITCHEN && order.status !== OrderStatus.READY) {
      throw new Error(`Order cannot be paid in current status: ${order.status}`);
    }

    const paymentMethod = await paymentRepository.findPaymentMethodByType(paymentMethodType);
    if (!paymentMethod || !paymentMethod.isEnabled) {
      throw new Error(`Payment method ${paymentMethodType} is disabled or invalid`);
    }

    let changeGiven = 0;
    const grandTotal = order.grandTotal.toNumber();

    if (paymentMethodType === PaymentMethodType.CASH) {
      if (amountPaid === undefined || amountPaid < grandTotal) {
        throw new Error(`Insufficient amount. Grand total is ${grandTotal}`);
      }
      changeGiven = Math.max(0, amountPaid - grandTotal);
    } else {
      // CARD or UPI
      if (paymentMethodType === PaymentMethodType.CARD && !referenceNumber) {
        throw new Error('Reference number is required for Card payments');
      }
    }

    const finalAmountPaid = paymentMethodType === PaymentMethodType.CASH ? (amountPaid as number) : grandTotal;

    // Prisma Transaction
    const result = await prisma.$transaction(async (tx: Prisma.TransactionClient) => {
      // 1. Create Payment
      const payment = await tx.payment.create({
        data: {
          orderId: order.id,
          paymentMethodId: paymentMethod.id,
          amountPaid: finalAmountPaid,
          changeGiven,
          referenceNumber: referenceNumber || null
        }
      });

      // 2. Update Order Status
      const updatedOrder = await tx.order.update({
        where: { id: order.id },
        data: { status: OrderStatus.PAID }
      });

      // 3. Update Table Status
      const updatedTable = await tx.table.update({
        where: { id: order.tableId },
        data: { status: TableStatus.AVAILABLE }
      });

      return { payment, updatedOrder, updatedTable };
    });

    // 4. Emit Socket Event
    socketEmitters.emitTableStatusUpdated({
      tableId: result.updatedTable.id,
      status: TableStatus.AVAILABLE
    });
    socketEmitters.emitOrderStatusUpdated({
      orderId: order.id,
      tableId: result.updatedTable.id,
      status: OrderStatus.PAID,
      updatedAt: result.updatedOrder.updatedAt
    });

    return {
      order: result.updatedOrder,
      payment: result.payment,
      changeGiven
    };
  }
};
