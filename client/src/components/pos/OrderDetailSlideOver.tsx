import React from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { orderApi } from '../../api/order.api';
import { formatPrice } from '../../utils/format';
import toast from 'react-hot-toast';

interface Props {
  orderId: string | null;
  isOpen: boolean;
  onClose: () => void;
}

export default function OrderDetailSlideOver({ orderId, isOpen, onClose }: Props) {
  const queryClient = useQueryClient();

  const { data: order, isLoading } = useQuery({
    queryKey: ['orders', orderId],
    queryFn: () => orderApi.getOne(orderId!),
    enabled: !!orderId && isOpen,
  });

  const cancelMut = useMutation({
    mutationFn: orderApi.cancel,
    onSuccess: () => {
      toast.success('Order Cancelled');
      queryClient.invalidateQueries({ queryKey: ['orders'] });
      onClose();
    },
    onError: (err: any) => toast.error(err.response?.data?.message || 'Failed to cancel')
  });

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex justify-end">
      {/* Backdrop */}
      <div className="absolute inset-0 bg-slate-900/20 backdrop-blur-sm transition-opacity" onClick={onClose} />
      
      {/* Slide Panel */}
      <div className="relative w-full max-w-md bg-white h-full shadow-2xl flex flex-col transform transition-transform animate-slideInRight">
        <div className="px-6 py-4 border-b flex justify-between items-center bg-slate-50">
          <h2 className="text-xl font-black text-slate-800 tracking-tight">Order Details</h2>
          <button onClick={onClose} className="w-8 h-8 flex items-center justify-center rounded-full bg-slate-200 text-slate-600 hover:bg-slate-300">×</button>
        </div>

        {isLoading || !order ? (
          <div className="flex-1 p-6 flex justify-center items-center text-slate-400">Loading...</div>
        ) : (
          <div className="flex-1 overflow-y-auto p-6 flex flex-col">
            <div className="flex justify-between items-start mb-6">
              <div>
                <p className="text-xs font-bold text-slate-400 uppercase tracking-widest mb-1">Order ID</p>
                <p className="font-mono font-medium text-slate-800">{order.id.slice(0,8)}</p>
              </div>
              <div className="text-right">
                <p className="text-xs font-bold text-slate-400 uppercase tracking-widest mb-1">Table</p>
                <p className="font-black text-lg text-slate-800">{order.table?.number || '?'}</p>
              </div>
            </div>

            <div className="bg-slate-50 rounded-xl border p-4 mb-6">
              <h3 className="text-xs font-bold text-slate-400 uppercase tracking-widest mb-3 border-b pb-2">Items</h3>
              <div className="space-y-3">
                {order.items?.map(item => (
                  <div key={item.id} className="flex justify-between items-center">
                    <div>
                      <span className="font-bold text-slate-800">{item.quantity}x</span>
                      <span className="ml-2 font-medium text-slate-700">{item.product?.name || 'Unknown Item'}</span>
                    </div>
                    <span className="font-medium text-slate-600">{formatPrice(Number(item.unitPrice) * item.quantity)}</span>
                  </div>
                ))}
              </div>
            </div>

            <div className="bg-slate-50 rounded-xl border p-4 mb-auto">
              <div className="flex justify-between text-sm font-medium text-slate-600 mb-2">
                <span>Subtotal</span>
                <span>{formatPrice(order.subtotal)}</span>
              </div>
              <div className="flex justify-between text-sm font-medium text-slate-600 mb-2">
                <span>Tax</span>
                <span>{formatPrice(order.taxTotal)}</span>
              </div>
              {Number(order.discountTotal) > 0 && (
                <div className="flex justify-between text-sm font-medium text-green-600 mb-2">
                  <span>Discount</span>
                  <span>-{formatPrice(order.discountTotal)}</span>
                </div>
              )}
              <div className="flex justify-between items-center mt-4 pt-4 border-t border-slate-200">
                <span className="font-black text-slate-800 uppercase tracking-wider">Total</span>
                <span className="font-black text-2xl text-slate-900">{formatPrice(order.grandTotal)}</span>
              </div>
            </div>

            {(order.status === 'DRAFT' || order.status === 'SENT_TO_KITCHEN') && (
              <div className="mt-6">
                <button 
                  onClick={() => { if(window.confirm('Are you sure you want to completely cancel this order?')) cancelMut.mutate(order.id) }} 
                  disabled={cancelMut.isPending}
                  className="w-full bg-red-50 text-red-600 border-2 border-red-100 font-bold py-3 rounded-xl hover:bg-red-100 transition-colors"
                >
                  Cancel Order
                </button>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
