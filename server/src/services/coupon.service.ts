// Stub for coupon validation
export const couponService = {
  validate: async (code: string) => {
    // In future modules, this will hit Prisma. For now, it fails gracefully or returns dummy data if needed.
    throw new Error('Coupons module not fully implemented yet');
  }
};
