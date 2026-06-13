import { prisma } from '../utils/prisma';
import { socketEmitters } from '../sockets/emitters';

export const sessionService = {
  getCurrentSession: async () => {
    // There should only be one OPEN session at a time
    const session = await prisma.session.findFirst({
      where: { status: 'OPEN' },
      include: { openedBy: { select: { name: true, email: true } } }
    });

    if (!session) return null;

    // Calculate live revenue for the current open session
    const summary = await sessionService.getSessionSummary(session.id);

    return {
      ...session,
      liveRevenue: summary.closingTotal,
      paidOrderCount: summary.paidOrderCount
    };
  },

  openSession: async (userId: string) => {
    // Check if any session is OPEN
    const openSession = await prisma.session.findFirst({
      where: { status: 'OPEN' }
    });

    if (openSession) {
      throw new Error('A session is already open');
    }

    const newSession = await prisma.session.create({
      data: {
        openedByUserId: userId,
        status: 'OPEN'
      },
      include: { openedBy: { select: { name: true, email: true } } }
    });

    return newSession;
  },

  closeSession: async (sessionId: string, userId: string) => {
    const session = await prisma.session.findUnique({
      where: { id: sessionId }
    });

    if (!session || session.status !== 'OPEN') {
      throw new Error('Session is not OPEN or does not exist');
    }

    const summary = await sessionService.getSessionSummary(sessionId);

    const updatedSession = await prisma.session.update({
      where: { id: sessionId },
      data: {
        status: 'CLOSED',
        closedAt: new Date(),
        closingTotal: summary.closingTotal
      }
    });

    socketEmitters.emitSessionClosed({
      sessionId,
      closingTotal: summary.closingTotal,
      closedAt: updatedSession.closedAt!
    });

    return { session: updatedSession, closingSummary: summary };
  },

  getSessionSummary: async (sessionId: string) => {
    const orders = await prisma.order.findMany({
      where: { sessionId }
    });

    const totalOrderCount = orders.length;
    const paidOrders = orders.filter(o => o.status === 'PAID');
    const cancelledOrders = orders.filter(o => o.status === 'CANCELLED');

    const paidOrderCount = paidOrders.length;
    const closingTotal = paidOrders.reduce((sum, order) => sum + parseFloat(order.grandTotal.toString()), 0);
    const averageOrderValue = paidOrderCount > 0 ? closingTotal / paidOrderCount : 0;

    return {
      closingTotal: parseFloat(closingTotal.toFixed(2)),
      paidOrderCount,
      totalOrderCount,
      cancelledOrderCount: cancelledOrders.length,
      averageOrderValue: parseFloat(averageOrderValue.toFixed(2))
    };
  },

  listSessions: async () => {
    return prisma.session.findMany({
      orderBy: { openedAt: 'desc' },
      include: { openedBy: { select: { name: true } } }
    });
  }
};
