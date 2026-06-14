import { Prisma } from '@prisma/client';
import { prisma } from '../utils/prisma';

type ReportRange = 'today' | 'week';

function getDateRange(range: ReportRange) {
  const end = new Date();
  const start = new Date();
  
  if (range === 'today') {
    start.setHours(0, 0, 0, 0);
  } else if (range === 'week') {
    start.setDate(start.getDate() - 6);
    start.setHours(0, 0, 0, 0);
  }
  
  return { start, end };
}

export const reportService = {
  getSummary: async (range: ReportRange) => {
    const { start, end } = getDateRange(range);

    const result: any[] = await prisma.$queryRaw`
      SELECT 
        COUNT(id) as "orderCount",
        COALESCE(SUM(CASE WHEN status::text = 'PAID' THEN "grandTotal" ELSE 0 END), 0) as "totalRevenue",
        COALESCE(AVG(CASE WHEN status::text = 'PAID' THEN "grandTotal" ELSE NULL END), 0) as "averageOrderValue",
        COUNT(CASE WHEN status::text = 'PAID' THEN 1 END) as "paidOrderCount",
        COUNT(CASE WHEN status::text = 'CANCELLED' THEN 1 END) as "cancelledOrderCount"
      FROM "Order"
      WHERE "createdAt" >= ${start} AND "createdAt" <= ${end};
    `;

    return {
      orderCount: Number(result[0]?.orderCount || 0),
      totalRevenue: Number(result[0]?.totalRevenue || 0),
      averageOrderValue: Number(result[0]?.averageOrderValue || 0),
      paidOrderCount: Number(result[0]?.paidOrderCount || 0),
      cancelledOrderCount: Number(result[0]?.cancelledOrderCount || 0),
    };
  },

  getTopProducts: async (range: ReportRange, limit = 10) => {
    const { start, end } = getDateRange(range);

    const result: any[] = await prisma.$queryRaw`
      SELECT 
        p.id as "productId",
        p.name as "productName",
        c.name as "categoryName",
        c."colorHex" as "categoryColor",
        COALESCE(SUM(oi.quantity), 0)::int as "quantitySold",
        COALESCE(SUM(oi.quantity * oi."unitPrice"), 0) as revenue
      FROM "OrderItem" oi
      JOIN "Order" o ON oi."orderId" = o.id
      JOIN "Product" p ON oi."productId" = p.id
      JOIN "Category" c ON p."categoryId" = c.id
      WHERE o.status::text = 'PAID' AND o."createdAt" >= ${start} AND o."createdAt" <= ${end}
      GROUP BY p.id, c.name, c."colorHex"
      ORDER BY revenue DESC
      LIMIT ${limit};
    `;

    return result.map(r => ({
      productId: r.productId,
      productName: r.productName,
      categoryName: r.categoryName,
      categoryColor: r.categoryColor,
      quantitySold: Number(r.quantitySold || 0),
      revenue: Number(r.revenue || 0),
    }));
  },

  getTopCategories: async (range: ReportRange) => {
    const { start, end } = getDateRange(range);

    const result: any[] = await prisma.$queryRaw`
      SELECT 
        c.id as "categoryId",
        c.name as "categoryName",
        c."colorHex" as "categoryColor",
        COALESCE(SUM(oi.quantity * oi."unitPrice"), 0) as revenue
      FROM "OrderItem" oi
      JOIN "Order" o ON oi."orderId" = o.id
      JOIN "Product" p ON oi."productId" = p.id
      JOIN "Category" c ON p."categoryId" = c.id
      WHERE o.status::text = 'PAID' AND o."createdAt" >= ${start} AND o."createdAt" <= ${end}
      GROUP BY c.id
      ORDER BY revenue DESC;
    `;

    const mapped = result.map(r => ({
      categoryId: r.categoryId,
      categoryName: r.categoryName,
      categoryColor: r.categoryColor,
      revenue: Number(r.revenue || 0),
    }));

    const totalRevenue = mapped.reduce((sum, item) => sum + item.revenue, 0);

    return mapped.map(item => ({
      ...item,
      percentage: totalRevenue > 0 ? (item.revenue / totalRevenue) * 100 : 0
    }));
  },

  getSalesOverTime: async (range: ReportRange) => {
    const { start, end } = getDateRange(range);

    // Get aggregated data from DB
    const result: any[] = await prisma.$queryRaw(
      range === 'today'
        ? Prisma.sql`
            SELECT 
              date_trunc('hour', "createdAt") as "timeBucket",
              COUNT(id) as "orderCount",
              COALESCE(SUM("grandTotal"), 0) as revenue
            FROM "Order"
            WHERE status::text = 'PAID' AND "createdAt" >= ${start} AND "createdAt" <= ${end}
            GROUP BY "timeBucket"
            ORDER BY "timeBucket" ASC;
          `
        : Prisma.sql`
            SELECT 
              date_trunc('day', "createdAt") as "timeBucket",
              COUNT(id) as "orderCount",
              COALESCE(SUM("grandTotal"), 0) as revenue
            FROM "Order"
            WHERE status::text = 'PAID' AND "createdAt" >= ${start} AND "createdAt" <= ${end}
            GROUP BY "timeBucket"
            ORDER BY "timeBucket" ASC;
          `
    );

    // Map db results for quick lookup
    const dataMap = new Map<string, any>();
    result.forEach(r => {
      const date = new Date(r.timeBucket);
      const key = range === 'today' 
        ? date.getHours().toString() 
        : date.toDateString();
      dataMap.set(key, r);
    });

    const finalData = [];

    // Zero-filling algorithm
    if (range === 'today') {
      // 0 to 23 hours
      for (let i = 0; i < 24; i++) {
        const key = i.toString();
        const r = dataMap.get(key);
        // label e.g., "10:00"
        const label = `${i.toString().padStart(2, '0')}:00`;
        finalData.push({
          label,
          orderCount: r ? Number(r.orderCount) : 0,
          revenue: r ? Number(r.revenue) : 0,
        });
      }
    } else {
      // Last 7 days
      for (let i = 6; i >= 0; i--) {
        const d = new Date(end);
        d.setDate(d.getDate() - i);
        const key = d.toDateString();
        const r = dataMap.get(key);
        // label e.g., "Mon"
        const days = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
        const label = i === 0 ? 'Today' : days[d.getDay()];
        finalData.push({
          label,
          orderCount: r ? Number(r.orderCount) : 0,
          revenue: r ? Number(r.revenue) : 0,
        });
      }
    }

    return finalData;
  }
};
