import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useMutation } from '@tanstack/react-query';
import { orderApi } from '../../api/order.api';
import { sessionApi } from '../../api/session.api';
import { useCart } from '../../contexts/CartContext';
import { formatPrice } from '../../utils/format';
import CartItem from './CartItem';
import CustomerAssign from './CustomerAssign';
import toast from 'react-hot-toast';
import CouponInput from './CouponInput';
import PaymentPanel from './PaymentPanel';
export default function Cart() {
  const navigate = useNavigate();
  const cart = useCart();
  const [showClearConfirm, setShowClearConfirm] = useState(false);


  const sendOrderMut = useMutation({
    mutationFn: async () => {
      cart.dispatch({ type: 'SET_LOADING', payload: true });
      
      // We must fetch an open session first to create a new order
      let activeSessionId = null;
      if (!cart.existingOrderId) {
        const sessions = await sessionApi.getCurrentOpen();
        if (!sessions || sessions.length === 0) throw new Error("No active session found. Please open a session first.");
        activeSessionId = sessions[0].id;
      }

      if (cart.existingOrderId) {
        // Sync items then send
        await orderApi.updateItems(cart.existingOrderId, cart.items.map(i => ({ productId: i.productId, quantity: i.quantity })));
        return orderApi.sendToKitchen(cart.existingOrderId);
      } else {
        // Create new draft then send
        if (!cart.tableId) throw new Error("Table is missing.");
        const newOrder = await orderApi.create({
          tableId: cart.tableId,
          sessionId: activeSessionId!,
          items: cart.items.map(i => ({ productId: i.productId, quantity: i.quantity }))
        });
        return orderApi.sendToKitchen(newOrder.id);
      }
    },
    onSuccess: () => {
      toast.success('Order sent to kitchen!');
      cart.dispatch({ type: 'CLEAR_CART' });
      navigate('/pos/tables');
    },
    onError: (err: any) => {
      toast.error(err.response?.data?.message || err.message || 'Failed to send order');
    },
    onSettled: () => {
      cart.dispatch({ type: 'SET_LOADING', payload: false });
    }
  });

  return (
    <div className="h-full flex flex-col bg-white border-l border-slate-200 shadow-[-10px_0_30px_rgba(0,0,0,0.03)] relative">
      {/* Header */}
      <div className="px-6 py-5 border-b border-slate-100 bg-slate-50/50">
        <h2 className="text-xl font-black text-slate-900 tracking-tight flex items-center gap-2">
          {cart.tableName ? cart.tableName : 'Loading Table...'}
          {cart.existingOrderId && (
             <span className="text-[10px] uppercase bg-amber-100 text-amber-700 px-2 py-0.5 rounded-full font-bold ml-2">Appending</span>
          )}
        </h2>
        <div className="mt-3">
          <CustomerAssign />
        </div>
      </div>

      {/* Items List */}
      <div className="flex-1 overflow-y-auto bg-slate-50/30 hide-scrollbar">
        {cart.items.length === 0 ? (
          <div className="h-full flex flex-col items-center justify-center text-slate-400 p-8 text-center">
            <svg className="w-16 h-16 mb-4 text-slate-200" fill="currentColor" viewBox="0 0 24 24">
              <path d="M20 3H4v10c0 2.21 1.79 4 4 4h6c2.21 0 4-1.79 4-4v-3h2c1.11 0 2-.89 2-2V5c0-1.11-.89-2-2-2zm0 5h-2V5h2v3zM4 19h16v2H4z" />
            </svg>
            <p className="font-bold text-slate-500">No items added yet</p>
            <p className="text-sm mt-1">Tap products on the left to add them to the cart.</p>
          </div>
        ) : (
          <div>
            {cart.items.map(item => (
              <CartItem key={item.productId} item={item} />
            ))}
          </div>
        )}
      </div>

      {/* Footer / Summary */}
      <div className="border-t border-slate-100 bg-white p-6 pb-8">
        <div className="mb-4">
          <CouponInput />
        </div>
        
        <div className="space-y-3 mb-6">
          <div className="flex justify-between text-slate-500 font-medium text-sm">
            <span>Subtotal ({cart.itemCount} items)</span>
            <span>{formatPrice(cart.subtotal)}</span>
          </div>
          <div className="flex justify-between text-slate-500 font-medium text-sm">
            <span>Tax</span>
            <span>{formatPrice(cart.taxTotal)}</span>
          </div>
          {cart.discountAmount > 0 && (
            <div className="flex justify-between text-emerald-600 font-bold text-sm">
              <span>Discount</span>
              <span>-{formatPrice(cart.discountAmount)}</span>
            </div>
          )}
          <div className="flex justify-between text-slate-900 font-black text-2xl pt-3 border-t border-slate-100 mt-2">
            <span>Total</span>
            <span>{formatPrice(cart.grandTotal)}</span>
          </div>
        </div>

        {cart.orderStatus === 'SENT_TO_KITCHEN' || cart.orderStatus === 'READY' ? (
          <div className="mt-4">
            <PaymentPanel />
          </div>
        ) : (
          <div className="flex gap-3 mt-4">
            {showClearConfirm ? (
              <button 
                onClick={() => { cart.dispatch({ type: 'CLEAR_CART' }); setShowClearConfirm(false); }}
                className="flex-1 bg-red-500 text-white font-bold rounded-2xl py-4 shadow-lg hover:bg-red-600 transition-colors"
              >
                Confirm Clear
              </button>
            ) : (
              <button 
                onClick={() => setShowClearConfirm(true)}
                disabled={cart.items.length === 0 || cart.isLoading}
                className="px-6 bg-slate-100 text-slate-600 font-bold rounded-2xl py-4 hover:bg-slate-200 disabled:opacity-50 transition-colors"
              >
                Clear
              </button>
            )}

            <button 
              onClick={() => sendOrderMut.mutate()}
              disabled={cart.items.length === 0 || cart.isLoading}
              className="flex-2 w-full bg-indigo-600 text-white font-black rounded-2xl py-4 shadow-[0_10px_30px_rgba(79,70,229,0.3)] hover:bg-indigo-700 disabled:opacity-50 disabled:shadow-none transition-all flex items-center justify-center gap-2"
            >
              {cart.isLoading ? (
                <svg className="animate-spin h-5 w-5 text-white" fill="none" viewBox="0 0 24 24">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                </svg>
              ) : (
                'Send to Kitchen'
              )}
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
