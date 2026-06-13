import React from 'react';
import {
  PieChart,
  Pie,
  Cell,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from 'recharts';
import { TopCategory } from '../../api/report.api';
import { formatPrice } from '../../utils/format';

interface TopCategoriesPieChartProps {
  data?: TopCategory[];
  isLoading?: boolean;
}

export const TopCategoriesPieChart: React.FC<TopCategoriesPieChartProps> = ({ data, isLoading }) => {
  if (isLoading) {
    return (
      <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm w-full h-[380px] flex flex-col items-center justify-center">
        <div className="w-1/3 h-6 bg-slate-200 animate-pulse rounded self-start mb-4" />
        <div className="w-48 h-48 rounded-full border-8 border-slate-100 animate-pulse" />
      </div>
    );
  }

  return (
    <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm w-full h-[380px] flex flex-col">
      <h3 className="text-lg font-black text-slate-800 mb-2">Revenue by Category</h3>
      
      {!data || data.length === 0 ? (
        <div className="flex-1 flex flex-col items-center justify-center text-slate-400 mt-6">
          <svg className="w-12 h-12 mb-2" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M20 13V6a2 2 0 00-2-2H6a2 2 0 00-2 2v7m16 0v5a2 2 0 01-2 2H6a2 2 0 01-2-2v-5m16 0h-2.586a1 1 0 00-.707.293l-2.414 2.414a1 1 0 01-.707.293h-3.172a1 1 0 01-.707-.293l-2.414-2.414A1 1 0 006.586 13H4" />
          </svg>
          <span className="font-semibold">No categories sold</span>
        </div>
      ) : (
        <div className="flex-1 w-full min-h-0">
          <ResponsiveContainer width="100%" height="100%">
            <PieChart>
              <Pie
                data={data}
                cx="50%"
                cy="50%"
                innerRadius={60}
                outerRadius={100}
                paddingAngle={5}
                dataKey="revenue"
                nameKey="categoryName"
              >
                {data.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={entry.categoryColor || '#94a3b8'} stroke="none" />
                ))}
              </Pie>
              <Tooltip 
                formatter={(value: any) => formatPrice(value)}
                contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 10px 25px -5px rgba(0, 0, 0, 0.1)', fontWeight: 'bold' }}
              />
              <Legend 
                verticalAlign="bottom" 
                height={36} 
                iconType="circle"
                wrapperStyle={{ fontSize: '12px', fontWeight: 600, color: '#475569' }}
              />
            </PieChart>
          </ResponsiveContainer>
        </div>
      )}
    </div>
  );
};
