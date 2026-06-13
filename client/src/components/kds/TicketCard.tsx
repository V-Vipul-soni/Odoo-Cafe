import React, { useState, useEffect } from 'react';
import toast from 'react-hot-toast';
import { api } from '../../lib/axios';
import { KDSOrderPayload } from '../../types/socket.types';

interface TicketCardProps {
  order: KDSOrderPayload;
}

const getTimeAgo = (dateStr: string | Date): string => {
  const diff = Math.floor((new Date().getTime() - new Date(dateStr).getTime()) / 1000);
  if (diff < 60) return `${diff}s ago`;
  const m = Math.floor(diff / 60);
  if (m < 60) return `${m}m ago`;
  const h = Math.floor(m / 60);
  const remainingM = m % 60;
  return remainingM > 0 ? `${h}h ${remainingM}m ago` : `${h}h ago`;
};

export const TicketCard: React.FC<TicketCardProps> = ({ order }) => {
  const [timeAgo, setTimeAgo] = useState(getTimeAgo(order.createdAt));
  const [isAdvancing, setIsAdvancing] = useState(false);

  useEffect(() => {
    // Update elapsed time every 30 seconds
    const timer = setInterval(() => {
      setTimeAgo(getTimeAgo(order.createdAt));
    }, 30000);
    return () => clearInterval(timer);
  }, [order.createdAt]);

  const allItemsDone = order.items.length > 0 && order.items.every(i => i.kdsStatus === 'DONE');
  const needsAdvanceToReady = order.status === 'PREPARING' && allItemsDone;

  const handleAdvanceStatus = async () => {
    if (isAdvancing) return;
    
    let nextStatus = '';
    if (order.status === 'SENT_TO_KITCHEN') {
      nextStatus = 'PREPARING';
    } else if (order.status === 'PREPARING') {
      if (!allItemsDone) {
        toast.error('Mark all items done first!');
        return;
      }
      nextStatus = 'READY';
    } else {
      return; // READY orders don't advance further from KDS
    }

    try {
      setIsAdvancing(true);
      await api.patch(`/orders/${order.orderId}/status`, { status: nextStatus });
      // We don't manually mutate cache here; the socket event will handle it
    } catch (error: any) {
      toast.error(error.response?.data?.message || error.response?.data?.error || 'Failed to advance order');
      setIsAdvancing(false);
    }
  };

  const cycleItemStatus = async (itemId: string, currentStatus: string) => {
    if (order.status === 'READY') return; // Cannot edit completed orders
    
    let nextStatus = 'PENDING';
    if (currentStatus === 'PENDING') nextStatus = 'PREPARING';
    else if (currentStatus === 'PREPARING') nextStatus = 'DONE';
    else if (currentStatus === 'DONE') return; // Don't cycle past DONE, though could allow reverting

    try {
      await api.patch(`/orders/${order.orderId}/items/${itemId}/status`, { kdsStatus: nextStatus });
    } catch (error: any) {
      toast.error('Failed to update item status');
    }
  };

  return (
    <div 
      className={`bg-white rounded-xl shadow-lg border-2 overflow-hidden flex flex-col transition-all duration-300 hover:brightness-105 cursor-pointer 
        ${needsAdvanceToReady ? 'border-emerald-500 shadow-[0_0_15px_rgba(16,185,129,0.5)] animate-pulse' : 'border-transparent'}`}
      onClick={handleAdvanceStatus}
    >
      {/* Header */}
      <div className={`px-4 py-3 border-b flex justify-between items-center ${
        order.status === 'SENT_TO_KITCHEN' ? 'bg-rose-50 border-rose-100' :
        order.status === 'PREPARING' ? 'bg-amber-50 border-amber-100' :
        'bg-emerald-50 border-emerald-100'
      }`}>
        <div>
          <div className="font-black text-lg text-slate-800">#ORDER-{order.orderNumber}</div>
          <div className="text-sm font-bold text-slate-500 mt-0.5">{order.tableNumber} · {order.floorName}</div>
        </div>
        <div className="bg-white px-3 py-1 rounded-full shadow-sm border border-slate-200 text-sm font-bold text-slate-600">
          {timeAgo}
        </div>
      </div>

      {/* Items */}
      <div className="flex-1 p-2 space-y-1">
        {order.items.map(item => (
          <div 
            key={item.id} 
            className="flex items-center justify-between p-3 rounded-lg hover:bg-slate-50 border border-transparent hover:border-slate-100 transition-colors"
            onClick={(e) => {
              e.stopPropagation();
              cycleItemStatus(item.id, item.kdsStatus);
            }}
          >
            <div className="flex items-center gap-3">
              <span className="font-bold text-lg w-6 text-center text-slate-700 bg-slate-100 rounded-md">
                {item.quantity}
              </span>
              <span className={`font-semibold text-[15px] ${item.kdsStatus === 'DONE' ? 'line-through text-slate-400' : 'text-slate-800'}`}>
                {item.productName}
              </span>
            </div>
            
            {/* Status Indicator */}
            <div className="flex-shrink-0">
              {item.kdsStatus === 'PENDING' && (
                <div className="w-5 h-5 rounded-full border-2 border-slate-300 bg-slate-100" />
              )}
              {item.kdsStatus === 'PREPARING' && (
                <div className="w-5 h-5 rounded-full bg-amber-400 shadow-[0_0_8px_rgba(251,191,36,0.6)] animate-pulse" />
              )}
              {item.kdsStatus === 'DONE' && (
                <div className="w-6 h-6 bg-emerald-500 rounded-full flex items-center justify-center shadow-sm">
                  <svg className="w-4 h-4 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" />
                  </svg>
                </div>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
