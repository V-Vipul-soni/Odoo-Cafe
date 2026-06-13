import React from 'react';
import { useQuery } from '@tanstack/react-query';
import { kdsApi } from '../../api/kds.api';
import { useKDSUpdates } from '../../hooks/useKDSUpdates';
import { KDSHeader } from '../../components/kds/KDSHeader';
import { TicketBoard } from '../../components/kds/TicketBoard';

export default function KDSPage() {
  // 1. Hook into real-time socket events for KDS
  useKDSUpdates();

  // 2. Initial fetch and fallback polling every 3 seconds
  const { data: orders = [], isLoading, isError } = useQuery({
    queryKey: ['kds', 'orders'],
    queryFn: kdsApi.fetchActiveOrders,
    refetchInterval: 3000,
  });

  const activeCount = orders.filter(o => o.status === 'SENT_TO_KITCHEN' || o.status === 'PREPARING').length;

  if (isLoading) {
    return (
      <div className="min-h-screen bg-[#0f172a] text-white flex flex-col items-center justify-center">
        <div className="w-16 h-16 border-4 border-slate-700 border-t-emerald-500 rounded-full animate-spin mb-6" />
        <h2 className="text-2xl font-bold tracking-widest animate-pulse">LOADING KDS...</h2>
      </div>
    );
  }

  if (isError) {
    return (
      <div className="min-h-screen bg-[#0f172a] text-white flex flex-col items-center justify-center text-rose-500">
        <h2 className="text-2xl font-bold mb-2">Error connecting to Kitchen API</h2>
        <p>Retrying...</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#0f172a] flex flex-col font-sans overflow-hidden">
      <KDSHeader activeCount={activeCount} />
      <TicketBoard orders={orders} />
    </div>
  );
}
