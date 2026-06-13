import React from 'react';
import { Product } from '../../types/catalog.types';
import { formatPrice } from '../../utils/format';

interface Props {
  product: Product;
  onClick?: (product: Product) => void;
}

export default function ProductCard({ product, onClick }: Props) {
  const bgColor = product.category?.colorHex || '#999999';

  return (
    <button 
      onClick={() => onClick && onClick(product)}
      className="bg-white rounded-lg shadow-sm border overflow-hidden flex items-stretch h-24 hover:shadow-md transition-shadow focus:outline-none w-full text-left"
    >
      <div className="w-2 shrink-0" style={{ backgroundColor: bgColor }} />
      <div className="p-3 flex flex-col justify-center flex-1">
        <h3 className="font-semibold text-gray-800 line-clamp-2 text-sm leading-tight">{product.name}</h3>
        <p className="text-gray-600 font-medium mt-1">{formatPrice(product.price)}</p>
      </div>
    </button>
  );
}
