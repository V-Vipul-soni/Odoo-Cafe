import { couponRepository } from '../repositories/coupon.repository';
import { Prisma } from '@prisma/client';

export const couponService = {
  listCoupons: async () => {
    return couponRepository.findAll();
  },

  createCoupon: async (data: Prisma.CouponCreateInput) => {
    // Unique check
    const existing = await couponRepository.findByCode(data.code);
    if (existing) throw new Error('Coupon code already exists');
    
    return couponRepository.create(data);
  },

  updateCoupon: async (id: string, data: Prisma.CouponUpdateInput) => {
    const coupon = await couponRepository.findById(id);
    if (!coupon) throw new Error('Coupon not found');

    if (data.code && data.code !== coupon.code) {
      const existing = await couponRepository.findByCode(data.code as string);
      if (existing && existing.id !== id) {
        throw new Error('Coupon code already exists');
      }
    }

    return couponRepository.update(id, data);
  },

  deleteCoupon: async (id: string) => {
    const coupon = await couponRepository.findById(id);
    if (!coupon) throw new Error('Coupon not found');
    return couponRepository.delete(id);
  },

  validateCoupon: async (code: string, orderSubtotal: number) => {
    const coupon = await couponRepository.findByCode(code);
    
    if (!coupon) {
      return { valid: false, reason: "Coupon code not found" };
    }
    
    if (!coupon.isActive) {
      return { valid: false, reason: "Coupon is no longer active" };
    }

    const value = parseFloat(coupon.discountValue.toString());
    let discountAmount = 0;

    if (coupon.discountType === 'PERCENTAGE') {
      discountAmount = orderSubtotal * (value / 100);
    } else {
      discountAmount = Math.min(value, orderSubtotal);
    }

    // Ensure 2 decimal precision
    discountAmount = parseFloat(discountAmount.toFixed(2));

    return {
      valid: true,
      discountAmount,
      couponId: coupon.id,
      discountType: coupon.discountType,
      discountValue: value
    };
  }
};
