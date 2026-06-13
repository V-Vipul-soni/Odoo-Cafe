import { PrismaClient } from '@prisma/client';
import { computeOrderTotals } from './src/services/order.service';

const prisma = new PrismaClient();

async function seedTestOrder() {
  try {
    console.log('Seeding a test order...');
    
    // 1. Get an Admin User
    const admin = await prisma.user.findFirst({ where: { role: 'ADMIN' } });
    if (!admin) throw new Error('No admin user found. Did you run the initial seed?');

    // 2. Ensure an Open Session exists
    let session = await prisma.session.findFirst({ where: { status: 'OPEN' } });
    if (!session) {
      session = await prisma.session.create({
        data: {
          openedByUserId: admin.id,
          status: 'OPEN'
        }
      });
      console.log('Created an OPEN session.');
    }

    // 3. Ensure a Table exists and is AVAILABLE
    let table = await prisma.table.findFirst({ where: { status: 'AVAILABLE' } });
    if (!table) {
      const floor = await prisma.floor.findFirst() || await prisma.floor.create({ data: { name: 'Main Floor' } });
      table = await prisma.table.create({
        data: { floorId: floor.id, number: 99, seats: 4, status: 'AVAILABLE' }
      });
      console.log('Created an AVAILABLE table.');
    }

    // 4. Ensure a Product exists
    let product = await prisma.product.findFirst({ where: { isActive: true } });
    if (!product) {
      const category = await prisma.category.findFirst() || await prisma.category.create({ data: { name: 'Drinks', colorHex: '#3b82f6' } });
      product = await prisma.product.create({
        data: {
          categoryId: category.id,
          name: 'Iced Latte',
          price: 120.00,
          kdsVisible: true,
          isActive: true
        }
      });
      console.log('Created an active product.');
    }

    // 5. Create the Order
    const { subtotal, taxTotal, grandTotal } = computeOrderTotals([{
      unitPrice: parseFloat(product.price.toString()),
      quantity: 2,
      taxRate: parseFloat(product.taxRate.toString())
    }]);

    const order = await prisma.$transaction(async (tx) => {
      await tx.table.update({ where: { id: table!.id }, data: { status: 'OCCUPIED' } });
      
      return tx.order.create({
        data: {
          sessionId: session!.id,
          tableId: table!.id,
          createdByUserId: admin.id,
          status: 'DRAFT',
          subtotal,
          taxTotal,
          discountTotal: 0,
          grandTotal,
          items: {
            create: [
              {
                productId: product!.id,
                quantity: 2,
                unitPrice: product!.price,
                kdsStatus: 'PENDING'
              }
            ]
          }
        }
      });
    });

    console.log('=============================================');
    console.log('✅ SUCCESS! Test Order Created');
    console.log('Order ID:', order.id);
    console.log('Grand Total:', order.grandTotal);
    console.log('Table Updated to OCCUPIED');
    console.log('=============================================');
    
  } catch (error) {
    console.error('Failed to seed test order:', error);
  } finally {
    await prisma.$disconnect();
  }
}

seedTestOrder();
