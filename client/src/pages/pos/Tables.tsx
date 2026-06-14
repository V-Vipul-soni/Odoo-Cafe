import React, { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { floorApi, tableApi } from '../../api/table.api';
import { useNavigate } from 'react-router-dom';
import { useRealtimeTables } from '../../hooks/useRealtimeTables';
import { SocketStatus } from '../../components/common/SocketStatus';
import { useAuth } from '../../contexts/AuthContext';
import { LogOut } from 'lucide-react';

export default function PosTables() {
  useRealtimeTables();
  const navigate = useNavigate();
  const { logout, user } = useAuth();
  const [selectedFloorId, setSelectedFloorId] = useState<string | null>(null);

  // Fetch structure only once or rarely
  const { data: floors, isLoading: floorsLoading } = useQuery({
    queryKey: ['floors'],
    queryFn: floorApi.list,
  });

  // Poll lightweight status endpoint every 5 seconds
  const { data: statuses } = useQuery({
    queryKey: ['tables', 'status'],
    queryFn: tableApi.getStatus,
    refetchInterval: 5000,
  });

  // Compute active floor, defaulting to first floor if none selected
  const activeFloor = floors?.find(f => f.id === selectedFloorId) || floors?.[0];

  // Map latest statuses over the structured tables
  const activeTables = activeFloor?.tables.map(table => {
    const liveStatus = statuses?.find(s => s.id === table.id);
    return { ...table, status: liveStatus ? liveStatus.status : table.status };
  }) || [];

  const handleTableClick = (tableId: string) => {
    navigate(`/pos/order/${tableId}`);
  };

  if (floorsLoading) return (
    <div className="h-screen bg-slate-50 flex flex-col items-center justify-center">
      <div className="w-12 h-12 border-4 border-slate-200 border-t-slate-800 rounded-full animate-spin mb-4" />
      <span className="text-xl font-bold text-slate-500 tracking-tight">Initializing Floor Plan...</span>
    </div>
  );

  return (
    <div className="h-screen bg-[#f4f7fb] flex flex-col font-sans selection:bg-slate-800 selection:text-white">
      {/* PREMIUM TOP BAR / TABS */}
      <div className="bg-white/80 backdrop-blur-xl shadow-[0_4px_30px_rgba(0,0,0,0.03)] z-20 border-b border-slate-200/60 sticky top-0">
        <div className="px-8 py-5 flex items-center justify-between">
          <div>
            <div className="flex items-center gap-4 mb-1">
              <h1 className="text-3xl font-black text-slate-900 tracking-tight">Select Table</h1>
              <SocketStatus />
            </div>
            <p className="text-sm font-semibold text-slate-500">Tap a table to begin or resume an order</p>
          </div>
          <div className="flex items-center gap-6">
            <div className="flex items-center gap-6 bg-slate-50 px-5 py-2.5 rounded-full border border-slate-100 shadow-inner">
              <div className="flex items-center gap-2">
                <div className="w-3 h-3 rounded-full bg-emerald-400 shadow-[0_0_8px_rgba(52,211,153,0.8)] animate-pulse" />
                <span className="text-sm font-bold text-slate-700 uppercase tracking-wider">Available</span>
              </div>
              <div className="w-px h-5 bg-slate-200" />
              <div className="flex items-center gap-2">
                <div className="w-3 h-3 rounded-full bg-red-500 shadow-[0_0_8px_rgba(239,68,68,0.8)]" />
                <span className="text-sm font-bold text-slate-700 uppercase tracking-wider">Occupied</span>
              </div>
            </div>
            
            {/* User Info, KDS Link & Logout */}
            <div className="flex items-center gap-3 pl-4 border-l border-slate-200">
              <button
                onClick={() => navigate('/kds')}
                className="hidden sm:flex items-center gap-2 px-4 py-2 rounded-full bg-orange-50 text-orange-600 font-bold hover:bg-orange-100 transition-colors"
                title="Kitchen Display System"
              >
                <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6V4m0 2a2 2 0 100 4m0-4a2 2 0 110 4m-6 8a2 2 0 100-4m0 4a2 2 0 110-4m0 4v2m0-6V4m6 6v10m6-2a2 2 0 100-4m0 4a2 2 0 110-4m0 4v2m0-6V4" />
                </svg>
                KDS
              </button>
              
              <div className="text-right hidden md:block pl-2">
                <p className="text-sm font-bold text-slate-900 leading-tight">{user?.name}</p>
                <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider">{user?.role}</p>
              </div>
              
              <button 
                onClick={() => logout()}
                className="w-10 h-10 rounded-full bg-slate-100 flex items-center justify-center text-slate-600 hover:bg-red-50 hover:text-red-600 transition-colors"
                title="Log Out"
              >
                <LogOut className="w-5 h-5" />
              </button>
            </div>
          </div>
        </div>
        
        {/* FLOOR TABS */}
        <div className="flex overflow-x-auto px-8 py-4 gap-3 hide-scrollbar">
          {floors?.map(floor => {
            const isActive = activeFloor?.id === floor.id;
            return (
              <button
                key={floor.id}
                onClick={() => setSelectedFloorId(floor.id)}
                className={`whitespace-nowrap px-8 py-3.5 rounded-full font-bold text-[15px] transition-all duration-300 active:scale-95
                  ${isActive 
                    ? 'bg-slate-900 text-white shadow-lg shadow-slate-900/20 translate-y-0' 
                    : 'bg-white text-slate-500 border border-slate-200 hover:border-slate-300 hover:text-slate-800 hover:shadow-sm hover:-translate-y-0.5'
                  }
                `}
              >
                {floor.name}
              </button>
            );
          })}
        </div>
      </div>

      {/* TABLE GRID */}
      <div className="flex-1 overflow-y-auto p-8 relative">
        {/* Decorative backdrop */}
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[800px] h-[800px] bg-gradient-to-br from-blue-100/30 to-emerald-50/20 rounded-full blur-[100px] -z-10 pointer-events-none" />

        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 2xl:grid-cols-8 gap-6 max-w-[1600px] mx-auto pb-24">
          {activeTables.map(table => {
            const isAvailable = table.status === 'AVAILABLE';
            return (
              <button
                key={table.id}
                onClick={() => handleTableClick(table.id)}
                className={`relative w-full aspect-square flex flex-col items-center justify-center rounded-[2rem] transition-all duration-300 active:scale-95 focus:outline-none group overflow-hidden
                  ${isAvailable 
                    ? 'bg-white shadow-sm hover:shadow-xl hover:-translate-y-1 border border-slate-200/50' 
                    : 'bg-gradient-to-br from-rose-500 to-red-600 shadow-lg shadow-red-500/30 text-white hover:scale-[1.02]'
                  }
                `}
              >
                {/* Available Inner Gradient */}
                {isAvailable && <div className="absolute inset-0 bg-gradient-to-b from-white to-slate-50 opacity-50" />}
                
                {/* Available Status Dot */}
                {isAvailable && (
                  <div className="absolute top-4 right-4 w-3.5 h-3.5 rounded-full bg-emerald-400 shadow-[0_0_12px_rgba(52,211,153,0.6)] border-2 border-white" />
                )}
                
                {/* Occupied Inner Overlay */}
                {!isAvailable && (
                  <>
                    <div className="absolute inset-0 bg-black/10" />
                    <div className="absolute top-0 left-0 w-full h-1/2 bg-gradient-to-b from-white/20 to-transparent" />
                  </>
                )}
                
                <span className={`text-5xl sm:text-6xl font-black mb-3 z-10 tracking-tighter drop-shadow-sm
                  ${isAvailable ? 'text-slate-800' : 'text-white'}
                `}>
                  {table.number}
                </span>
                
                <span className={`text-[11px] sm:text-xs font-bold px-3.5 py-1.5 rounded-full z-10 backdrop-blur-md uppercase tracking-widest
                  ${isAvailable ? 'bg-slate-100 text-slate-500 border border-slate-200/50' : 'bg-black/20 text-white border border-white/10 shadow-inner'}
                `}>
                  {table.seats} Seats
                </span>
              </button>
            );
          })}
          
          {activeTables.length === 0 && (
            <div className="col-span-full py-32 flex flex-col items-center justify-center">
              <div className="w-24 h-24 rounded-full bg-slate-200/50 flex items-center justify-center mb-6">
                <svg className="w-10 h-10 text-slate-400" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M20 12H4M12 20V4" /></svg>
              </div>
              <p className="text-2xl font-bold text-slate-400 tracking-tight">No tables mapped to this floor.</p>
              <p className="text-slate-400 mt-2 font-medium">Use the Admin dashboard to build the layout.</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
