import React, { memo } from 'react';
import { formatPrice } from '../../utils/format';

interface Props {
  product: any;
  categoryColor: string;
  onClick: () => void;
}

const ProductCard = memo(({ product, categoryColor, onClick }: Props) => {
  return (
    <button 
      onClick={onClick}
      className="group relative bg-white rounded-3xl p-5 text-left border border-slate-100 shadow-[0_4px_20px_rgba(0,0,0,0.02)] hover:shadow-[0_10px_40px_rgba(0,0,0,0.08)] hover:border-slate-200 hover:-translate-y-1 transition-all flex flex-col h-full overflow-hidden"
    >
      <div 
        className="absolute top-0 left-0 right-0 h-1.5 opacity-80 group-hover:opacity-100 transition-opacity" 
        style={{ backgroundColor: categoryColor || '#94a3b8' }} 
      />
      <div className="flex-1">
        <h3 className="font-bold text-slate-800 text-lg leading-tight group-hover:text-slate-900 transition-colors">
          {product.name}
        </h3>
        {product.description && (
          <p className="text-slate-400 text-sm mt-2 line-clamp-2 leading-relaxed">
            {product.description}
          </p>
        )}
      </div>
      <div className="mt-6 flex items-end justify-between w-full">
        <div className="font-black text-indigo-600 text-xl tracking-tight">
          {formatPrice(product.price)}
        </div>
        <div className="w-8 h-8 rounded-full bg-slate-50 flex items-center justify-center text-slate-400 group-hover:bg-indigo-50 group-hover:text-indigo-600 transition-colors">
          <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M12 4v16m8-8H4" />
          </svg>
        </div>
      </div>
    </button>
  );
});

export default ProductCard;
