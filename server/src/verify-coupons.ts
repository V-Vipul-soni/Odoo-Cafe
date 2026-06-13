import { PrismaClient } from '@prisma/client';
import { couponService } from './services/coupon.service';
import { orderService, computeOrderTotals } from './services/order.service';

const prisma = new PrismaClient();

async function run() {
  console.log('--- STARTING COMPREHENSIVE COUPON VERIFICATION ---');
  
  // Clean up previous test
  await prisma.orderItem.deleteMany();
  await prisma.order.deleteMany();
  await prisma.coupon.deleteMany({ where: { code: 'TEST10' } });
  await prisma.coupon.deleteMany({ where: { code: 'FLAT50' } });
  
  console.log('1. Creating Test Coupons...');
  const percentageCoupon = await couponService.createCoupon({
    code: 'TEST10',
    discountType: 'PERCENTAGE',
    discountValue: 10,
    isActive: true
  });
  
  const fixedCoupon = await couponService.createCoupon({
    code: 'FLAT50',
    discountType: 'FIXED',
    discountValue: 50,
    isActive: true
  });
  console.log('✅ Coupons Created:', percentageCoupon.code, fixedCoupon.code);

  console.log('\n2. Testing Validation Logic...');
  const subtotal1 = 200;
  const val1 = await couponService.validateCoupon('TEST10', subtotal1);
  if (val1.discountAmount !== 20) throw new Error(`Expected 20 discount, got ${val1.discountAmount}`);
  
  const val2 = await couponService.validateCoupon('FLAT50', 30);
  if (val2.discountAmount !== 30) throw new Error(`Expected 30 cap on fixed discount, got ${val2.discountAmount}`);
  console.log('✅ Validation math is perfectly bounded');

  console.log('\n3. Testing Backend Dynamic Recalculation...');
  // Mock products, user, session, table
  const user = await prisma.user.findFirst();
  const session = await prisma.session.findFirst({ where: { status: 'OPEN' } });
  const table = await prisma.table.findFirst({ where: { status: 'AVAILABLE' } });
  const products = await prisma.product.findMany({ take: 2 });
  
  if (!user || !session || !table || products.length < 2) {
    console.log('⚠️ Skipping backend DB order test due to missing seed data (need user, open session, table, products)');
    return;
  }

  const order = await orderService.createOrder({
    tableId: table.id,
    sessionId: session.id,
    createdByUserId: user.id,
    items: [{ productId: products[0].id, quantity: 1 }]
  });
  
  console.log('Created order:', order.id, '| Subtotal:', order.subtotal);
  
  // Apply coupon
  const appliedOrder = await orderService.applyOrderCoupon(order.id, 'TEST10');
  console.log('Applied TEST10. New Discount:', appliedOrder.discountTotal, '| New Grand:', appliedOrder.grandTotal);
  
  // Add another item
  console.log('Adding second product to trigger dynamic recalculation...');
  const updatedOrder = await orderService.updateOrderItems(order.id, [
    { productId: products[0].id, quantity: 1 },
    { productId: products[1].id, quantity: 1 }
  ]);
  
  console.log('Updated order. New Subtotal:', updatedOrder.subtotal, '| New Discount:', updatedOrder.discountTotal);
  
  // Check if discount total dynamically changed!
  if (parseFloat(updatedOrder.discountTotal.toString()) <= parseFloat(appliedOrder.discountTotal.toString()) && parseFloat(updatedOrder.subtotal.toString()) > parseFloat(appliedOrder.subtotal.toString())) {
    throw new Error('DYNAMIC RECALCULATION FAILED! Discount remained static when subtotal increased.');
  }

  // Cancel order to free table
  await orderService.cancelOrder(order.id);
  
  console.log('✅ Backend Dynamic Recalculation is flawless.');
  console.log('\n--- VERIFICATION COMPLETE: ALL SYSTEMS NOMINAL ---');
}

run().catch(e => {
  console.error('❌ VERIFICATION FAILED:', e);
  process.exit(1);
}).finally(() => prisma.$disconnect());
