import React from 'react';
import { KDSOrderPayload } from '../../types/socket.types';
import { TicketCard } from './TicketCard';

interface TicketBoardProps {
  orders: KDSOrderPayload[];
}

export const TicketBoard: React.FC<TicketBoardProps> = ({ orders }) => {
  // Group orders by status
  const toCook = orders.filter(o => o.status === 'SENT_TO_KITCHEN');
  const preparing = orders.filter(o => o.status === 'PREPARING');
  // For COMPLETED (READY), sort so latest completed are on top if possible. 
  // Wait, backend sorts by createdAt ASC, meaning oldest at the top.
  // For completed, oldest might be at the top, but we want the recently completed at the top.
  // Actually, let's just reverse the READY array to show most recently sent to KDS or most recently completed.
  const completed = [...orders.filter(o => o.status === 'READY')].reverse();

  return (
    <div className="grid grid-cols-1 md:grid-cols-3 gap-6 p-6 h-[calc(100vh-73px)] overflow-hidden bg-[#0f172a]">
      
      {/* TO COOK COLUMN */}
      <div className="flex flex-col h-full bg-slate-800/50 rounded-2xl overflow-hidden border border-slate-700/50">
        <div className="bg-rose-500/10 border-b border-rose-500/20 px-5 py-4 flex justify-between items-center">
          <h2 className="text-rose-400 font-black tracking-widest text-lg">TO COOK</h2>
          <span className="bg-rose-500 text-white font-bold px-3 py-1 rounded-full text-sm">{toCook.length}</span>
        </div>
        <div className="flex-1 overflow-y-auto p-4 space-y-4 hide-scrollbar">
          {toCook.map(order => (
            <TicketCard key={order.orderId} order={order} />
          ))}
          {toCook.length === 0 && (
            <div className="h-full flex items-center justify-center text-slate-500 font-semibold italic">No incoming orders</div>
          )}
        </div>
      </div>

      {/* PREPARING COLUMN */}
      <div className="flex flex-col h-full bg-slate-800/50 rounded-2xl overflow-hidden border border-slate-700/50">
        <div className="bg-amber-500/10 border-b border-amber-500/20 px-5 py-4 flex justify-between items-center">
          <h2 className="text-amber-400 font-black tracking-widest text-lg">PREPARING</h2>
          <span className="bg-amber-500 text-white font-bold px-3 py-1 rounded-full text-sm">{preparing.length}</span>
        </div>
        <div className="flex-1 overflow-y-auto p-4 space-y-4 hide-scrollbar">
          {preparing.map(order => (
            <TicketCard key={order.orderId} order={order} />
          ))}
          {preparing.length === 0 && (
            <div className="h-full flex items-center justify-center text-slate-500 font-semibold italic">Nothing being prepared</div>
          )}
        </div>
      </div>

      {/* COMPLETED COLUMN */}
      <div className="flex flex-col h-full bg-slate-800/50 rounded-2xl overflow-hidden border border-slate-700/50">
        <div className="bg-emerald-500/10 border-b border-emerald-500/20 px-5 py-4 flex justify-between items-center">
          <h2 className="text-emerald-400 font-black tracking-widest text-lg">COMPLETED</h2>
          <span className="bg-emerald-500 text-white font-bold px-3 py-1 rounded-full text-sm">{completed.length}</span>
        </div>
        <div className="flex-1 overflow-y-auto p-4 space-y-4 hide-scrollbar">
          {completed.map((order, index) => (
            <div key={order.orderId} className={`transition-opacity duration-500 ${index >= 5 ? 'opacity-40 grayscale hover:grayscale-0 hover:opacity-100' : ''}`}>
              <TicketCard order={order} />
            </div>
          ))}
          {completed.length === 0 && (
            <div className="h-full flex items-center justify-center text-slate-500 font-semibold italic">No completed orders yet</div>
          )}
        </div>
      </div>

    </div>
  );
};
