import React, { useState } from 'react';
import { useMutation } from '@tanstack/react-query';
import { couponApi } from '../../api/coupon.api';
import { orderApi } from '../../api/order.api';
import { useCart } from '../../contexts/CartContext';
import toast from 'react-hot-toast';

export default function CouponInput() {
  const cart = useCart();
  const [isExpanded, setIsExpanded] = useState(false);
  const [code, setCode] = useState('');
  const [error, setError] = useState('');

  const validateMutation = useMutation({
    mutationFn: (c: string) => couponApi.validate(c, cart.subtotal),
    onSuccess: async (data, variables) => {
      if (!data.valid) {
        setError(data.reason || 'Invalid coupon');
        return;
      }
      
      try {
        // If an order already exists, apply to DB
        if (cart.existingOrderId) {
          await orderApi.applyCoupon(cart.existingOrderId, variables);
        }
        
        cart.dispatch({ 
          type: 'APPLY_COUPON', 
          payload: { code: variables, amount: data.discountAmount || 0 } 
        });
        
        setIsExpanded(false);
        setCode('');
      } catch (err: any) {
        setError(err.response?.data?.message || 'Failed to apply coupon');
      }
    },
    onError: (err: any) => {
      setError(err.response?.data?.message || 'Failed to apply coupon');
    }
  });

  const removeMutation = useMutation({
    mutationFn: async () => {
      if (cart.existingOrderId) {
        await orderApi.applyCoupon(cart.existingOrderId, '');
      }
    },
    onSuccess: () => {
      cart.dispatch({ type: 'REMOVE_COUPON' });
    },
    onError: (err: any) => {
      toast.error(err.response?.data?.message || 'Failed to remove coupon');
    }
  });

  const handleApply = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    if (!code) return;
    validateMutation.mutate(code);
  };

  // If a coupon is already applied
  if (cart.couponCode) {
    return (
      <div className="mx-6 mt-4 p-3 bg-green-50/50 border border-green-200/60 rounded-xl flex items-center justify-between">
        <div className="flex items-center gap-2">
          <svg className="w-5 h-5 text-green-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
          </svg>
          <span className="font-bold text-green-800 text-sm">
            {cart.couponCode} applied
          </span>
        </div>
        <button
          onClick={() => removeMutation.mutate()}
          disabled={removeMutation.isPending}
          className="p-1 text-green-600/50 hover:text-green-800 hover:bg-green-100 rounded-lg transition-colors disabled:opacity-50"
        >
          <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M6 18L18 6M6 6l12 12" />
          </svg>
        </button>
      </div>
    );
  }

  // If no coupon is applied
  return (
    <div className="mx-6 mt-4">
      {!isExpanded ? (
        <button 
          onClick={() => setIsExpanded(true)}
          className="text-sm font-bold text-blue-600 hover:text-blue-700 flex items-center gap-1.5 transition-colors"
        >
          <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 7h.01M7 3h5c.512 0 1.024.195 1.414.586l7 7a2 2 0 010 2.828l-7 7a2 2 0 01-2.828 0l-7-7A1.994 1.994 0 013 12V7a4 4 0 014-4z" />
          </svg>
          Apply Coupon ▸
        </button>
      ) : (
        <form onSubmit={handleApply} className="bg-slate-50 border border-slate-200/60 p-3 rounded-xl">
          <div className="flex gap-2">
            <input
              type="text"
              value={code}
              onChange={e => setCode(e.target.value.toUpperCase())}
              placeholder="Enter code"
              className="flex-1 min-w-0 px-3 py-2 bg-white border border-slate-200 rounded-lg text-sm font-bold text-slate-800 focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 uppercase tracking-wider transition-all"
            />
            <button
              type="submit"
              disabled={!code || validateMutation.isPending}
              className="px-4 py-2 bg-slate-900 text-white font-bold text-sm rounded-lg hover:bg-slate-800 disabled:opacity-50 transition-colors"
            >
              Apply
            </button>
          </div>
          {error && (
            <p className="text-red-500 text-xs font-bold mt-2 flex items-center gap-1">
              <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
              {error}
            </p>
          )}
        </form>
      )}
    </div>
  );
}
