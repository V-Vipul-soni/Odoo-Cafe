import React, { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { orderApi } from '../../api/order.api';
import { formatPrice } from '../../utils/format';
import { OrderStatus } from '../../types/order.types';
import OrderDetailSlideOver from '../../components/pos/OrderDetailSlideOver';
import CustomerAssign from '../../components/pos/CustomerAssign';

const STATUS_CONFIG: Record<OrderStatus, { label: string, classes: string }> = {
  DRAFT: { label: 'Draft', classes: 'bg-slate-100 text-slate-600 border-slate-200' },
  SENT_TO_KITCHEN: { label: 'Sent', classes: 'bg-blue-100 text-blue-700 border-blue-200' },
  PREPARING: { label: 'Preparing', classes: 'bg-amber-100 text-amber-700 border-amber-200' },
  READY: { label: 'Ready', classes: 'bg-emerald-100 text-emerald-700 border-emerald-200' },
  PAID: { label: 'Paid', classes: 'bg-slate-800 text-white border-slate-900' },
  CANCELLED: { label: 'Cancelled', classes: 'bg-red-50 text-red-600 border-red-100' }
};

export default function OrdersListPage() {
  const [statusFilter, setStatusFilter] = useState<OrderStatus | 'ALL'>('ALL');
  const [selectedOrderId, setSelectedOrderId] = useState<string | null>(null);

  const { data: orders, isLoading } = useQuery({
    queryKey: ['orders', statusFilter],
    queryFn: () => orderApi.list({ status: statusFilter === 'ALL' ? undefined : statusFilter }),
    refetchInterval: 5000,
  });

  return (
    <div className="min-h-screen bg-[#f4f7fb] font-sans selection:bg-slate-800 selection:text-white pb-20">
      <div className="bg-white/80 backdrop-blur-xl shadow-[0_4px_30px_rgba(0,0,0,0.03)] z-20 border-b border-slate-200/60 sticky top-0">
        <div className="px-8 py-6">
          <div className="flex justify-between items-center mb-4">
            <h1 className="text-3xl font-black text-slate-900 tracking-tight">Orders List</h1>
            {/* TEMPORARY MOUNT FOR TESTING CUSTOMER ASSIGN WIDGET */}
            <CustomerAssign />
          </div>
          
          <div className="flex gap-2 overflow-x-auto hide-scrollbar pb-2">
            <button
              onClick={() => setStatusFilter('ALL')}
              className={`px-5 py-2 rounded-full text-sm font-bold transition-all border ${statusFilter === 'ALL' ? 'bg-slate-900 text-white border-slate-900 shadow-md' : 'bg-white text-slate-600 border-slate-200 hover:bg-slate-50'}`}
            >
              All Active
            </button>
            {(Object.keys(STATUS_CONFIG) as OrderStatus[]).map(status => (
              <button
                key={status}
                onClick={() => setStatusFilter(status)}
                className={`px-5 py-2 rounded-full text-sm font-bold transition-all border ${statusFilter === status ? 'bg-slate-900 text-white border-slate-900 shadow-md' : 'bg-white text-slate-600 border-slate-200 hover:bg-slate-50'}`}
              >
                {STATUS_CONFIG[status].label}
              </button>
            ))}
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-8 mt-8">
        <div className="bg-white rounded-[24px] shadow-sm border border-slate-200/60 overflow-hidden">
          <table className="min-w-full divide-y divide-slate-100">
            <thead className="bg-slate-50/50">
              <tr>
                <th className="px-6 py-4 text-left text-xs font-bold text-slate-500 uppercase tracking-widest">Order ID</th>
                <th className="px-6 py-4 text-center text-xs font-bold text-slate-500 uppercase tracking-widest">Table</th>
                <th className="px-6 py-4 text-left text-xs font-bold text-slate-500 uppercase tracking-widest">Status</th>
                <th className="px-6 py-4 text-right text-xs font-bold text-slate-500 uppercase tracking-widest">Total</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {isLoading ? (
                <tr><td colSpan={4} className="px-6 py-12 text-center text-slate-400 font-medium">Loading orders...</td></tr>
              ) : orders?.length === 0 ? (
                <tr><td colSpan={4} className="px-6 py-12 text-center text-slate-400 font-medium">No orders found matching this filter.</td></tr>
              ) : (
                orders?.map(order => {
                  const statusInfo = STATUS_CONFIG[order.status];
                  return (
                    <tr 
                      key={order.id} 
                      onClick={() => setSelectedOrderId(order.id)}
                      className="hover:bg-slate-50 cursor-pointer transition-colors"
                    >
                      <td className="px-6 py-5 whitespace-nowrap">
                        <div className="font-mono font-medium text-slate-800">{order.id.slice(0, 8)}</div>
                        <div className="text-xs text-slate-400 mt-1">{new Date(order.createdAt).toLocaleTimeString()}</div>
                      </td>
                      <td className="px-6 py-5 whitespace-nowrap text-center">
                        <span className="inline-flex items-center justify-center w-8 h-8 rounded-full bg-slate-100 font-black text-slate-700">
                          {order.table?.number || '?'}
                        </span>
                      </td>
                      <td className="px-6 py-5 whitespace-nowrap">
                        <span className={`px-3 py-1 text-xs font-black uppercase tracking-wider rounded-full border ${statusInfo.classes}`}>
                          {statusInfo.label}
                        </span>
                      </td>
                      <td className="px-6 py-5 whitespace-nowrap text-right font-black text-lg text-slate-900">
                        {formatPrice(order.grandTotal)}
                      </td>
                    </tr>
                  )
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      <OrderDetailSlideOver 
        orderId={selectedOrderId} 
        isOpen={!!selectedOrderId} 
        onClose={() => setSelectedOrderId(null)} 
      />
    </div>
  );
}
