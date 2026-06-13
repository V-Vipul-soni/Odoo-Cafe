import React, { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { reportApi, ReportRange } from '../../api/report.api';
import { SummaryCard } from '../../components/reports/SummaryCard';
import { SalesChart } from '../../components/reports/SalesChart';
import { TopCategoriesPieChart } from '../../components/reports/TopCategoriesPieChart';
import { TopProductsTable } from '../../components/reports/TopProductsTable';
import { formatPrice } from '../../utils/format';

export default function ReportsPage() {
  const [range, setRange] = useState<ReportRange>('today');

  const { data: summary, isLoading: isLoadingSummary } = useQuery({
    queryKey: ['report-summary', range],
    queryFn: () => reportApi.getSummary(range),
  });

  const { data: sales, isLoading: isLoadingSales } = useQuery({
    queryKey: ['report-sales', range],
    queryFn: () => reportApi.getSalesOverTime(range),
  });

  const { data: categories, isLoading: isLoadingCategories } = useQuery({
    queryKey: ['report-categories', range],
    queryFn: () => reportApi.getTopCategories(range),
  });

  const { data: products, isLoading: isLoadingProducts } = useQuery({
    queryKey: ['report-products', range],
    queryFn: () => reportApi.getTopProducts(range),
  });

  return (
    <div className="flex-1 bg-slate-50/50 p-8 overflow-y-auto h-full hide-scrollbar">
      <div className="max-w-7xl mx-auto space-y-8">
        
        {/* Header & Tabs */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <h1 className="text-3xl font-black text-slate-800 tracking-tight">Analytics Dashboard</h1>
            <p className="text-slate-500 font-medium mt-1">Monitor your cafe's performance and sales trends.</p>
          </div>
          <div className="bg-slate-200/60 p-1 rounded-xl flex items-center shrink-0">
            <button
              onClick={() => setRange('today')}
              className={`px-6 py-2 rounded-lg font-bold text-sm transition-all ${range === 'today' ? 'bg-white text-indigo-600 shadow-sm' : 'text-slate-500 hover:text-slate-700'}`}
            >
              Today
            </button>
            <button
              onClick={() => setRange('week')}
              className={`px-6 py-2 rounded-lg font-bold text-sm transition-all ${range === 'week' ? 'bg-white text-indigo-600 shadow-sm' : 'text-slate-500 hover:text-slate-700'}`}
            >
              This Week
            </button>
          </div>
        </div>

        {/* ROW 1: Summary Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          <SummaryCard
            label="Total Revenue"
            value={formatPrice(summary?.totalRevenue || 0)}
            icon={(
              <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
            )}
            color="indigo"
            isLoading={isLoadingSummary}
          />
          <SummaryCard
            label="Orders"
            value={summary?.orderCount || 0}
            icon={(
              <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
              </svg>
            )}
            color="amber"
            isLoading={isLoadingSummary}
          />
          <SummaryCard
            label="Avg Order Value"
            value={formatPrice(summary?.averageOrderValue || 0)}
            icon={(
              <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 7h8m0 0v8m0-8l-8 8-4-4-6 6" />
              </svg>
            )}
            color="green"
            isLoading={isLoadingSummary}
          />
          <SummaryCard
            label="Paid Orders"
            value={summary?.paidOrderCount || 0}
            trend={{ label: `${summary?.cancelledOrderCount || 0} Cancelled`, isNegative: (summary?.cancelledOrderCount || 0) > 0, isNeutral: (summary?.cancelledOrderCount || 0) === 0 }}
            icon={(
              <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
            )}
            color="green"
            isLoading={isLoadingSummary}
          />
        </div>

        {/* ROW 2: Charts */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2">
            <SalesChart data={sales} isLoading={isLoadingSales} />
          </div>
          <div className="lg:col-span-1">
            <TopCategoriesPieChart data={categories} isLoading={isLoadingCategories} />
          </div>
        </div>

        {/* ROW 3: Table */}
        <div className="w-full">
          <TopProductsTable data={products} isLoading={isLoadingProducts} />
        </div>

      </div>
    </div>
  );
}
