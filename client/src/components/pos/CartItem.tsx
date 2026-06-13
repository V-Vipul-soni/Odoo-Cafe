import React from 'react';
import { CartItem as ICartItem, useCart } from '../../contexts/CartContext';
import { formatPrice } from '../../utils/format';

export default function CartItem({ item }: { item: ICartItem }) {
  const { dispatch } = useCart();

  const handleMinus = () => {
    if (item.quantity > 1) {
      dispatch({ type: 'UPDATE_QUANTITY', payload: { productId: item.productId, quantity: item.quantity - 1 } });
    }
  };

  const handlePlus = () => {
    if (item.quantity < 99) {
      dispatch({ type: 'UPDATE_QUANTITY', payload: { productId: item.productId, quantity: item.quantity + 1 } });
    }
  };

  return (
    <div className="flex items-center p-4 bg-white border-b border-slate-100 last:border-0 hover:bg-slate-50 transition-colors">
      <div className="w-1.5 h-12 rounded-full mr-4" style={{ backgroundColor: item.categoryColor || '#94a3b8' }} />
      <div className="flex-1 min-w-0">
        <h4 className="font-bold text-slate-800 truncate text-sm">{item.productName}</h4>
        <div className="text-slate-500 text-xs font-medium mt-1">{formatPrice(item.unitPrice)}</div>
      </div>
      
      <div className="flex flex-col items-end gap-2 ml-4">
        <div className="font-black text-slate-900 text-sm">
          {formatPrice(item.unitPrice * item.quantity)}
        </div>
        <div className="flex items-center bg-slate-100 rounded-lg p-1">
          <button 
            onClick={handleMinus} 
            disabled={item.quantity <= 1}
            className="w-7 h-7 rounded-md flex items-center justify-center text-slate-600 hover:bg-white hover:shadow-sm disabled:opacity-50 disabled:hover:bg-transparent transition-all"
          >
            -
          </button>
          <span className="w-8 text-center text-sm font-bold text-slate-800">{item.quantity}</span>
          <button 
            onClick={handlePlus}
            disabled={item.quantity >= 99}
            className="w-7 h-7 rounded-md flex items-center justify-center text-slate-600 hover:bg-white hover:shadow-sm disabled:opacity-50 disabled:hover:bg-transparent transition-all"
          >
            +
          </button>
        </div>
      </div>

      <button 
        onClick={() => dispatch({ type: 'REMOVE_ITEM', payload: { productId: item.productId } })}
        className="ml-4 p-2 text-red-400 hover:text-red-600 hover:bg-red-50 rounded-xl transition-colors"
      >
        <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
        </svg>
      </button>
    </div>
  );
}
