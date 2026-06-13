import { Request, Response } from 'express';
import { paymentService } from '../services/payment.service';
import { PaymentMethodType } from '@prisma/client';

export const paymentController = {
  getPaymentMethods: async (req: Request, res: Response) => {
    try {
      const methods = await paymentService.getPaymentMethods();
      res.json({ success: true, data: methods });
    } catch (error: any) {
      res.status(500).json({ success: false, message: error.message });
    }
  },

  updatePaymentMethod: async (req: Request, res: Response) => {
    try {
      const type = req.params.type as PaymentMethodType;
      const { isEnabled, upiId } = req.body;
      const method = await paymentService.updatePaymentMethod(type, { isEnabled, upiId });
      res.json({ success: true, data: method });
    } catch (error: any) {
      res.status(400).json({ success: false, message: error.message });
    }
  },

  getUpiPayload: async (req: Request, res: Response) => {
    try {
      const { id } = req.params;
      const data = await paymentService.generateUpiPayload(id);
      res.json({ success: true, data });
    } catch (error: any) {
      res.status(400).json({ success: false, message: error.message });
    }
  },

  processPayment: async (req: Request, res: Response) => {
    try {
      const { id } = req.params;
      const { paymentMethodType, amountPaid, referenceNumber } = req.body;
      const result = await paymentService.processPayment({
        orderId: id,
        paymentMethodType,
        amountPaid,
        referenceNumber
      });
      res.json({ success: true, data: result });
    } catch (error: any) {
      res.status(400).json({ success: false, message: error.message });
    }
  }
};
