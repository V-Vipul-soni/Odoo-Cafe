import { updateCouponSchema, createCouponSchema } from './validators/coupon.validator';

const updatePayload = {
  body: {
    isActive: false
  }
};

const createPayload = {
  body: {
    code: 'HELLO10',
    discountType: 'PERCENTAGE',
    discountValue: 10,
    isActive: true
  }
};

try {
  const result = updateCouponSchema.parse(updatePayload);
  console.log("Update Success:", result);
} catch (e: any) {
  console.error("Update Error:", e.errors);
}

try {
  const result = createCouponSchema.parse(createPayload);
  console.log("Create Success:", result);
} catch (e: any) {
  console.error("Create Error:", e.errors);
}
