import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { floorApi, tableApi } from '../../api/table.api';
import { Floor, Table } from '../../types/table.types';
import Modal from '../../components/ui/Modal';
import toast from 'react-hot-toast';

export default function AdminTables() {
  const queryClient = useQueryClient();
  const [selectedFloorId, setSelectedFloorId] = useState<string | null>(null);
  
  // Modals state
  const [isFloorModalOpen, setIsFloorModalOpen] = useState(false);
  const [floorName, setFloorName] = useState('');
  
  const [isTableModalOpen, setIsTableModalOpen] = useState(false);
  const [editingTable, setEditingTable] = useState<Table | null>(null);
  const [tableForm, setTableForm] = useState({ number: 1, seats: 2 });

  const { data: floors, isLoading } = useQuery({
    queryKey: ['floors'],
    queryFn: floorApi.list,
  });

  const activeFloor = floors?.find(f => f.id === selectedFloorId) || floors?.[0];

  const createFloorMut = useMutation({
    mutationFn: floorApi.create,
    onSuccess: (newFloor) => {
      toast.success('Floor created');
      queryClient.invalidateQueries({ queryKey: ['floors'] });
      setIsFloorModalOpen(false);
      setFloorName('');
      setSelectedFloorId(newFloor.id);
    },
    onError: (err: any) => toast.error(err.response?.data?.message || 'Failed to create floor')
  });

  const deleteFloorMut = useMutation({
    mutationFn: floorApi.delete,
    onSuccess: () => {
      toast.success('Floor deleted');
      queryClient.invalidateQueries({ queryKey: ['floors'] });
      setSelectedFloorId(null);
    },
    onError: (err: any) => toast.error(err.response?.data?.message || 'Failed to delete floor')
  });

  const saveTableMut = useMutation({
    mutationFn: (data: typeof tableForm) => 
      editingTable ? tableApi.update(editingTable.id, data) : tableApi.create({ ...data, floorId: activeFloor!.id }),
    onSuccess: () => {
      toast.success(editingTable ? 'Table updated' : 'Table created');
      queryClient.invalidateQueries({ queryKey: ['floors'] });
      setIsTableModalOpen(false);
    },
    onError: (err: any) => toast.error(err.response?.data?.message || 'Failed to save table')
  });

  const deleteTableMut = useMutation({
    mutationFn: tableApi.delete,
    onSuccess: () => {
      toast.success('Table deleted');
      queryClient.invalidateQueries({ queryKey: ['floors'] });
    },
    onError: (err: any) => toast.error(err.response?.data?.message || 'Failed to delete table')
  });

  const openTableModal = (table: Table | null = null) => {
    setEditingTable(table);
    if (table) {
      setTableForm({ number: table.number, seats: table.seats });
    } else {
      setTableForm({ number: (activeFloor?.tables.length || 0) + 1, seats: 2 });
    }
    setIsTableModalOpen(true);
  };

  return (
    <div className="flex h-[calc(100vh-4rem)] bg-slate-50 overflow-hidden font-sans">
      {/* LEFT PANEL: FLOORS */}
      <div className="w-72 bg-white/80 backdrop-blur-xl border-r border-slate-200/60 shadow-[4px_0_24px_rgba(0,0,0,0.02)] flex flex-col z-10">
        <div className="p-6 border-b border-slate-100 flex justify-between items-center bg-white/50">
          <h2 className="font-extrabold text-xl text-slate-800 tracking-tight">Floors</h2>
          <button 
            onClick={() => setIsFloorModalOpen(true)} 
            className="w-8 h-8 flex items-center justify-center rounded-full bg-slate-900 text-white hover:bg-slate-800 hover:scale-105 transition-all shadow-md shadow-slate-900/20 font-medium"
          >
            +
          </button>
        </div>
        <div className="flex-1 overflow-y-auto p-4 space-y-2">
          {isLoading && <div className="p-4 text-slate-400 animate-pulse text-sm font-medium">Loading layout...</div>}
          {floors?.map(floor => {
            const isActive = activeFloor?.id === floor.id;
            return (
              <div 
                key={floor.id} 
                onClick={() => setSelectedFloorId(floor.id)}
                className={`p-4 rounded-xl cursor-pointer flex justify-between items-center transition-all duration-200 group
                  ${isActive ? 'bg-slate-900 text-white shadow-lg shadow-slate-900/20' : 'bg-transparent text-slate-600 hover:bg-white hover:shadow-sm border border-transparent hover:border-slate-100'}
                `}
              >
                <div className="flex items-center gap-3">
                  <div className={`w-2 h-2 rounded-full ${isActive ? 'bg-emerald-400 shadow-[0_0_8px_rgba(52,211,153,0.8)]' : 'bg-slate-300'}`} />
                  <span className="font-bold text-[15px]">{floor.name}</span>
                </div>
                <button 
                  onClick={(e) => { e.stopPropagation(); if (window.confirm('Delete this floor?')) deleteFloorMut.mutate(floor.id); }}
                  className={`opacity-0 group-hover:opacity-100 transition-opacity w-6 h-6 flex items-center justify-center rounded-md
                    ${isActive ? 'hover:bg-white/20 text-white/70 hover:text-white' : 'hover:bg-red-50 text-slate-400 hover:text-red-500'}
                  `}
                >
                  ×
                </button>
              </div>
            );
          })}
          {floors?.length === 0 && (
            <div className="p-6 text-center text-sm font-medium text-slate-400 border-2 border-dashed border-slate-200 rounded-xl mt-4">
              No floors created yet.
            </div>
          )}
        </div>
      </div>

      {/* RIGHT PANEL: TABLES */}
      <div className="flex-1 overflow-y-auto p-8 relative">
        {/* Decorative background blob */}
        <div className="absolute top-0 right-0 w-[500px] h-[500px] bg-gradient-to-bl from-blue-100/40 to-emerald-50/20 rounded-full blur-3xl -z-10 pointer-events-none translate-x-1/3 -translate-y-1/3" />
        
        {activeFloor ? (
          <div className="max-w-7xl mx-auto">
            <div className="flex justify-between items-end mb-8">
              <div>
                <p className="text-sm font-bold text-slate-400 uppercase tracking-widest mb-1">Floor Plan</p>
                <h1 className="text-4xl font-black text-slate-900 tracking-tight">{activeFloor.name}</h1>
              </div>
              <button 
                onClick={() => openTableModal()} 
                className="bg-emerald-500 text-white px-6 py-3 rounded-full font-bold shadow-lg shadow-emerald-500/30 hover:bg-emerald-600 hover:shadow-emerald-500/40 hover:-translate-y-0.5 transition-all active:scale-95"
              >
                + Add Table
              </button>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-6 pb-20">
              {activeFloor.tables.map(table => (
                <div 
                  key={table.id} 
                  className="bg-white rounded-[24px] shadow-sm hover:shadow-xl hover:-translate-y-1 transition-all duration-300 border border-slate-200/60 p-6 flex flex-col items-center relative group overflow-hidden"
                >
                  {/* Subtle status gradient background */}
                  <div className={`absolute inset-0 opacity-10 ${table.status === 'AVAILABLE' ? 'bg-gradient-to-br from-emerald-300 to-teal-500' : 'bg-gradient-to-br from-rose-400 to-red-600'}`} />
                  
                  <div className={`w-20 h-20 rounded-full flex items-center justify-center mb-4 shadow-inner relative z-10
                    ${table.status === 'AVAILABLE' ? 'bg-emerald-50 border-2 border-emerald-200 text-emerald-700' : 'bg-red-50 border-2 border-red-200 text-red-700'}
                  `}>
                    <span className="text-4xl font-black tracking-tighter">{table.number}</span>
                  </div>
                  
                  <div className="text-sm text-slate-500 font-bold mb-4 flex items-center gap-1.5 z-10">
                    <svg className="w-4 h-4 opacity-70" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0z" />
                    </svg>
                    {table.seats} Seats
                  </div>
                  
                  <div className={`text-[10px] tracking-widest uppercase font-extrabold px-3 py-1.5 rounded-full z-10
                    ${table.status === 'AVAILABLE' ? 'bg-emerald-100/80 text-emerald-800 shadow-sm' : 'bg-red-100/80 text-red-800 shadow-sm'}
                  `}>
                    {table.status}
                  </div>
                  
                  {/* Glassmorphism Hover Actions */}
                  <div className="absolute inset-0 bg-white/60 backdrop-blur-md opacity-0 group-hover:opacity-100 transition-all duration-300 flex flex-col items-center justify-center gap-3 z-20">
                    <button onClick={() => openTableModal(table)} className="bg-slate-900 text-white px-5 py-2 rounded-full font-bold text-sm shadow-lg hover:scale-105 transition-transform w-24">Edit</button>
                    <button onClick={() => { if (window.confirm('Delete this table?')) deleteTableMut.mutate(table.id); }} className="bg-white text-red-600 border-2 border-red-100 px-5 py-2 rounded-full font-bold text-sm shadow-lg hover:bg-red-50 hover:scale-105 transition-transform w-24">Delete</button>
                  </div>
                </div>
              ))}
              {activeFloor.tables.length === 0 && (
                <div className="col-span-full py-20 flex flex-col items-center justify-center text-slate-400">
                  <div className="w-24 h-24 bg-slate-100 rounded-full flex items-center justify-center mb-4">
                    <span className="text-4xl text-slate-300">+</span>
                  </div>
                  <p className="font-semibold text-lg">No tables configured</p>
                  <p className="text-sm">Click "Add Table" to start building your layout.</p>
                </div>
              )}
            </div>
          </div>
        ) : (
          <div className="h-full flex flex-col items-center justify-center text-slate-400 max-w-sm mx-auto text-center">
            <div className="w-32 h-32 bg-white shadow-xl shadow-slate-200/50 rounded-full flex items-center justify-center mb-6">
              <svg className="w-12 h-12 text-slate-300" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 002-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10" /></svg>
            </div>
            <h3 className="text-xl font-bold text-slate-700 mb-2">Setup Your Restaurant</h3>
            <p className="text-sm font-medium">Select a floor from the sidebar, or create a new one to begin designing your table layout.</p>
          </div>
        )}
      </div>

      {/* MODALS */}
      <Modal title="Create New Floor" isOpen={isFloorModalOpen} onClose={() => setIsFloorModalOpen(false)}>
        <form onSubmit={(e) => { e.preventDefault(); createFloorMut.mutate(floorName); }} className="space-y-6 pt-2">
          <div>
            <label className="block text-sm font-bold text-slate-700 mb-2">Floor Name (e.g. Patio, Main Room)</label>
            <input autoFocus required type="text" value={floorName} onChange={e => setFloorName(e.target.value)} className="w-full rounded-xl border-slate-300 shadow-sm focus:border-slate-500 focus:ring-slate-500 p-3 bg-slate-50 font-medium" placeholder="Enter floor name..." />
          </div>
          <button type="submit" disabled={createFloorMut.isPending} className="w-full bg-slate-900 text-white rounded-xl py-3.5 font-bold shadow-lg hover:bg-slate-800 transition-colors">
            Create Floor
          </button>
        </form>
      </Modal>

      <Modal title={editingTable ? "Edit Table Details" : "Add New Table"} isOpen={isTableModalOpen} onClose={() => setIsTableModalOpen(false)}>
        <form onSubmit={(e) => { e.preventDefault(); saveTableMut.mutate(tableForm); }} className="space-y-6 pt-2">
          <div className="grid grid-cols-2 gap-6">
            <div>
              <label className="block text-sm font-bold text-slate-700 mb-2">Table Number</label>
              <input required type="number" min="1" value={tableForm.number} onChange={e => setTableForm({ ...tableForm, number: parseInt(e.target.value) || 1 })} className="w-full rounded-xl border-slate-300 shadow-sm p-3 bg-slate-50 font-bold text-lg text-center" />
            </div>
            <div>
              <label className="block text-sm font-bold text-slate-700 mb-2">Seat Capacity</label>
              <input required type="number" min="1" value={tableForm.seats} onChange={e => setTableForm({ ...tableForm, seats: parseInt(e.target.value) || 2 })} className="w-full rounded-xl border-slate-300 shadow-sm p-3 bg-slate-50 font-bold text-lg text-center" />
            </div>
          </div>
          <button type="submit" disabled={saveTableMut.isPending} className="w-full bg-emerald-500 text-white rounded-xl py-3.5 font-bold shadow-lg shadow-emerald-500/20 hover:bg-emerald-600 transition-colors">
            {editingTable ? 'Save Changes' : 'Create Table'}
          </button>
        </form>
      </Modal>
    </div>
  );
}
