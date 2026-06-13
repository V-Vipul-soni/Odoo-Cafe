import React from 'react';

export interface SummaryCardProps {
  label: string;
  value: React.ReactNode;
  icon: React.ReactNode;
  color?: 'indigo' | 'green' | 'amber' | 'red';
  trend?: {
    label: string;
    isPositive?: boolean;
    isNegative?: boolean;
    isNeutral?: boolean;
  };
  isLoading?: boolean;
}

export const SummaryCard: React.FC<SummaryCardProps> = ({
  label,
  value,
  icon,
  color = 'indigo',
  trend,
  isLoading = false,
}) => {
  const colorStyles = {
    indigo: 'bg-indigo-50 text-indigo-600',
    green: 'bg-emerald-50 text-emerald-600',
    amber: 'bg-amber-50 text-amber-600',
    red: 'bg-rose-50 text-rose-600',
  };

  if (isLoading) {
    return (
      <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm flex flex-col gap-4">
        <div className="flex justify-between items-start">
          <div className="w-2/5 h-6 bg-slate-200 animate-pulse rounded" />
          <div className="w-12 h-12 bg-slate-200 animate-pulse rounded-xl" />
        </div>
        <div className="w-3/5 h-10 bg-slate-200 animate-pulse rounded" />
      </div>
    );
  }

  return (
    <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm flex flex-col justify-between">
      <div className="flex justify-between items-start mb-4">
        <h3 className="text-sm font-bold text-slate-500 uppercase tracking-wider">{label}</h3>
        <div className={`p-3 rounded-xl ${colorStyles[color]}`}>
          {icon}
        </div>
      </div>
      <div className="flex items-end justify-between">
        <div className="text-3xl font-black text-slate-800 tracking-tight">{value}</div>
        {trend && (
          <div
            className={`px-2 py-1 rounded-full text-xs font-bold whitespace-nowrap ${
              trend.isPositive ? 'bg-emerald-50 text-emerald-700' : ''
            } ${
              trend.isNegative ? 'bg-rose-50 text-rose-700' : ''
            } ${
              trend.isNeutral ? 'bg-slate-100 text-slate-600' : ''
            }`}
          >
            {trend.label}
          </div>
        )}
      </div>
    </div>
  );
};

