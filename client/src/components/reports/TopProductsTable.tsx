import React from 'react';
import { TopProduct } from '../../api/report.api';
import { formatPrice } from '../../utils/format';

interface TopProductsTableProps {
  data?: TopProduct[];
  isLoading?: boolean;
}

export const TopProductsTable: React.FC<TopProductsTableProps> = ({ data, isLoading }) => {
  return (
    <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm w-full">
      <h3 className="text-lg font-black text-slate-800 mb-4">Top 10 Products</h3>
      
      <div className="overflow-x-auto">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="border-b border-slate-200 text-slate-500 text-sm">
              <th className="pb-3 font-bold w-16 text-center">Rank</th>
              <th className="pb-3 font-bold">Product</th>
              <th className="pb-3 font-bold">Category</th>
              <th className="pb-3 font-bold">Qty Sold</th>
              <th className="pb-3 font-bold text-right">Revenue</th>
            </tr>
          </thead>
          <tbody>
            {isLoading ? (
              Array.from({ length: 5 }).map((_, i) => (
                <tr key={i} className="border-b border-slate-100 last:border-0">
                  <td className="py-4"><div className="w-8 h-4 bg-slate-200 animate-pulse rounded mx-auto" /></td>
                  <td className="py-4"><div className="w-32 h-4 bg-slate-200 animate-pulse rounded" /></td>
                  <td className="py-4"><div className="w-24 h-4 bg-slate-200 animate-pulse rounded" /></td>
                  <td className="py-4"><div className="w-12 h-4 bg-slate-200 animate-pulse rounded" /></td>
                  <td className="py-4 text-right"><div className="w-20 h-6 bg-slate-200 animate-pulse rounded ml-auto" /></td>
                </tr>
              ))
            ) : (!data || data.length === 0) ? (
              <tr>
                <td colSpan={5} className="py-8 text-center text-slate-500 font-medium">
                  No products sold in this period
                </td>
              </tr>
            ) : (
              data.map((row, index) => (
                <tr key={row.productId} className="border-b border-slate-100 last:border-0 hover:bg-slate-50 transition-colors">
                  <td className="py-4 text-center">
                    {index === 0 ? <span className="text-xl" title="Rank 1">🥇</span> :
                     index === 1 ? <span className="text-xl" title="Rank 2">🥈</span> :
                     index === 2 ? <span className="text-xl" title="Rank 3">🥉</span> :
                     <span className="font-bold text-slate-400 w-6 inline-block text-center">{index + 1}</span>}
                  </td>
                  <td className="py-4 font-bold text-slate-800">{row.productName}</td>
                  <td className="py-4">
                    <div className="flex items-center gap-2">
                      <div className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: row.categoryColor || '#94a3b8' }} />
                      <span className="text-sm font-semibold text-slate-600">{row.categoryName}</span>
                    </div>
                  </td>
                  <td className="py-4 font-bold text-slate-600">{row.quantitySold}</td>
                  <td className="py-4 text-right">
                    <span className="font-black text-emerald-600 bg-emerald-50 px-2.5 py-1 rounded-md">
                      {formatPrice(row.revenue)}
                    </span>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};

