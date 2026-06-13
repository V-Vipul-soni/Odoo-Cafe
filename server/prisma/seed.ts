import { PrismaClient, UserRole, PaymentMethodType, DiscountType } from '@prisma/client';
import bcryptjs from 'bcryptjs';

const prisma = new PrismaClient();

async function main() {
  console.log('Starting seed...');

  // 1. Users
  const adminPassword = bcryptjs.hashSync('Admin@1234', 10);
  const admin = await prisma.user.upsert({
    where: { email: 'admin@cafedemo.com' },
    update: {},
    create: {
      name: 'Cafe Admin',
      email: 'admin@cafedemo.com',
      passwordHash: adminPassword,
      role: UserRole.ADMIN,
    },
  });
  console.log(`Upserted User: ${admin.email} (${admin.role})`);

  const empPassword = bcryptjs.hashSync('Emp@1234', 10);
  const emp1 = await prisma.user.upsert({
    where: { email: 'emp1@cafedemo.com' },
    update: {},
    create: {
      name: 'Employee One',
      email: 'emp1@cafedemo.com',
      passwordHash: empPassword,
      role: UserRole.EMPLOYEE,
    },
  });
  console.log(`Upserted User: ${emp1.email} (${emp1.role})`);

  const emp2 = await prisma.user.upsert({
    where: { email: 'emp2@cafedemo.com' },
    update: {},
    create: {
      name: 'Employee Two',
      email: 'emp2@cafedemo.com',
      passwordHash: empPassword,
      role: UserRole.EMPLOYEE,
    },
  });
  console.log(`Upserted User: ${emp2.email} (${emp2.role})`);

  // 2. Categories
  const catDrinks = await prisma.category.upsert({
    where: { name: 'Drinks' },
    update: {},
    create: { name: 'Drinks', colorHex: '#3B82F6' },
  });
  console.log(`Upserted Category: ${catDrinks.name}`);

  const catFood = await prisma.category.upsert({
    where: { name: 'Food' },
    update: {},
    create: { name: 'Food', colorHex: '#F59E0B' },
  });
  console.log(`Upserted Category: ${catFood.name}`);

  const catDesserts = await prisma.category.upsert({
    where: { name: 'Desserts' },
    update: {},
    create: { name: 'Desserts', colorHex: '#EC4899' },
  });
  console.log(`Upserted Category: ${catDesserts.name}`);

  // 3. Products
  const products = [
    // Drinks (3)
    { name: 'Cold Coffee', categoryId: catDrinks.id, price: 150.00 },
    { name: 'Masala Chai', categoryId: catDrinks.id, price: 50.00 },
    { name: 'Fresh Lime Soda', categoryId: catDrinks.id, price: 90.00 },
    // Food (5)
    { name: 'Margherita Pizza', categoryId: catFood.id, price: 350.00 },
    { name: 'Veg Grilled Sandwich', categoryId: catFood.id, price: 120.00 },
    { name: 'French Fries', categoryId: catFood.id, price: 100.00 },
    { name: 'Penne Alfredo Pasta', categoryId: catFood.id, price: 280.00 },
    { name: 'Paneer Tikka Wrap', categoryId: catFood.id, price: 180.00 },
    // Desserts (2)
    { name: 'Chocolate Brownie', categoryId: catDesserts.id, price: 160.00 },
    { name: 'Vanilla Ice Cream', categoryId: catDesserts.id, price: 80.00 },
  ];

  for (const p of products) {
    // We don't have a unique constraint on Product name in the schema, 
    // but for seeding idempotency, we can upsert by finding first, or we can just findFirst and create if not exists
    let product = await prisma.product.findFirst({ where: { name: p.name } });
    if (!product) {
      product = await prisma.product.create({
        data: p
      });
      console.log(`Created Product: ${product.name}`);
    } else {
      console.log(`Skipped Product (Already exists): ${product.name}`);
    }
  }

  // 4. Floors & Tables
  const floor1 = await prisma.floor.upsert({
    where: { name: 'Ground Floor' },
    update: {},
    create: { name: 'Ground Floor' },
  });
  console.log(`Upserted Floor: ${floor1.name}`);

  for (let i = 1; i <= 4; i++) {
    const table = await prisma.table.upsert({
      where: { floorId_number: { floorId: floor1.id, number: i } },
      update: {},
      create: { floorId: floor1.id, number: i, seats: i % 2 === 0 ? 4 : 2 },
    });
    console.log(`Upserted Table: T${table.number} on ${floor1.name}`);
  }

  const floor2 = await prisma.floor.upsert({
    where: { name: 'First Floor' },
    update: {},
    create: { name: 'First Floor' },
  });
  console.log(`Upserted Floor: ${floor2.name}`);

  for (let i = 5; i <= 8; i++) {
    const table = await prisma.table.upsert({
      where: { floorId_number: { floorId: floor2.id, number: i } },
      update: {},
      create: { floorId: floor2.id, number: i, seats: 4 },
    });
    console.log(`Upserted Table: T${table.number} on ${floor2.name}`);
  }

  // 5. Payment Methods
  const pmCash = await prisma.paymentMethod.upsert({
    where: { type: PaymentMethodType.CASH },
    update: {},
    create: { type: PaymentMethodType.CASH, isEnabled: true },
  });
  console.log(`Upserted PaymentMethod: ${pmCash.type}`);

  const pmCard = await prisma.paymentMethod.upsert({
    where: { type: PaymentMethodType.CARD },
    update: {},
    create: { type: PaymentMethodType.CARD, isEnabled: true },
  });
  console.log(`Upserted PaymentMethod: ${pmCard.type}`);

  const pmUpi = await prisma.paymentMethod.upsert({
    where: { type: PaymentMethodType.UPI },
    update: { upiId: 'cafe@upi' },
    create: { type: PaymentMethodType.UPI, isEnabled: true, upiId: 'cafe@upi' },
  });
  console.log(`Upserted PaymentMethod: ${pmUpi.type}`);

  // 6. Coupons
  const coupon = await prisma.coupon.upsert({
    where: { code: 'DEMO10' },
    update: {},
    create: {
      code: 'DEMO10',
      discountType: DiscountType.PERCENTAGE,
      discountValue: 10.00,
      isActive: true,
    },
  });
  console.log(`Upserted Coupon: ${coupon.code}`);

  console.log('Seeding finished successfully.');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
