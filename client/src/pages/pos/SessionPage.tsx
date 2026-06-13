import React, { useState } from 'react';
import { useSession } from '../../hooks/useSession';
import { useAuth } from '../../contexts/AuthContext';
import { ClosingSessionModal } from '../../components/pos/ClosingSessionModal';
import { ClosingSummary } from '../../api/session.api';
import toast from 'react-hot-toast';

export default function SessionPage() {
  const { currentSession, isLoading, openSession, isOpening, closeSession, isClosing } = useSession();
  const { user } = useAuth();
  const [closingSummary, setClosingSummary] = useState<ClosingSummary | null>(null);

  if (isLoading) {
    return (
      <div className="flex-1 flex items-center justify-center">
        <div className="w-12 h-12 border-4 border-slate-200 border-t-indigo-600 rounded-full animate-spin" />
      </div>
    );
  }

  const handleOpenSession = async () => {
    openSession();
  };

  const handleCloseSession = async () => {
    if (!currentSession) return;
    
    if (window.confirm('Are you sure? This will end the current session.')) {
      try {
        const result = await closeSession(currentSession.id);
        setClosingSummary(result.closingSummary);
      } catch (err) {
        // Error is handled in the hook via toast
      }
    }
  };

  // STATE 1: No open session
  if (!currentSession) {
    return (
      <div className="flex-1 bg-slate-50 p-8 flex items-center justify-center min-h-[calc(100vh-64px)]">
        <div className="max-w-md w-full bg-white rounded-2xl shadow-sm border border-slate-200 p-8 text-center">
          <div className="w-20 h-20 bg-slate-100 rounded-full flex items-center justify-center mx-auto mb-6">
            <svg className="w-10 h-10 text-slate-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
            </svg>
          </div>
          <h2 className="text-2xl font-black text-slate-800 tracking-tight mb-2">No Active Session</h2>
          <p className="text-slate-500 mb-8 font-medium">A session must be opened before you can process orders.</p>
          
          {user?.role === 'ADMIN' ? (
            <button
              onClick={handleOpenSession}
              disabled={isOpening}
              className="w-full py-3 px-4 bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50 disabled:cursor-not-allowed text-white font-bold rounded-xl transition-colors shadow-lg shadow-indigo-600/30 flex items-center justify-center gap-2"
            >
              {isOpening ? (
                <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
              ) : (
                <>
                  <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6v6m0 0v6m0-6h6m-6 0H6" />
                  </svg>
                  Open Session
                </>
              )}
            </button>
          ) : (
            <div className="bg-amber-50 text-amber-800 p-4 rounded-xl border border-amber-100 font-medium">
              Only Administrators can open a new session. Please contact your manager.
            </div>
          )}
        </div>
      </div>
    );
  }

  // STATE 2: Session is open
  const openedDate = new Date(currentSession.openedAt);
  
  return (
    <div className="flex-1 bg-slate-50 p-8 min-h-[calc(100vh-64px)]">
      <div className="max-w-3xl mx-auto">
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-3xl font-black text-slate-800 tracking-tight">Current Session</h1>
            <p className="text-slate-500 font-medium mt-1">
              Opened by <span className="font-bold text-slate-700">{currentSession.openedBy?.name || 'Unknown'}</span>
            </p>
          </div>
          <div className="flex items-center gap-2 bg-emerald-50 text-emerald-700 px-4 py-2 rounded-full border border-emerald-200 font-bold">
            <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
            OPEN
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
          <div className="bg-white rounded-2xl p-6 shadow-sm border border-slate-200 flex flex-col justify-center">
            <h3 className="text-sm font-bold text-slate-400 uppercase tracking-wider mb-2">Live Revenue</h3>
            <div className="text-4xl font-black text-indigo-600">
              ₹{(currentSession.liveRevenue || 0).toFixed(2)}
            </div>
          </div>
          
          <div className="bg-white rounded-2xl p-6 shadow-sm border border-slate-200 flex flex-col justify-center">
            <h3 className="text-sm font-bold text-slate-400 uppercase tracking-wider mb-2">Paid Orders</h3>
            <div className="text-4xl font-black text-slate-800">
              {currentSession.paidOrderCount || 0}
            </div>
          </div>
        </div>

        <div className="bg-white rounded-2xl p-6 shadow-sm border border-slate-200 mb-8">
          <h3 className="text-lg font-bold text-slate-800 mb-4">Session Details</h3>
          <div className="space-y-4">
            <div className="flex justify-between items-center py-2 border-b border-slate-50">
              <span className="text-slate-500 font-medium">Session ID</span>
              <span className="text-slate-800 font-mono text-sm bg-slate-100 px-2 py-1 rounded">{currentSession.id}</span>
            </div>
            <div className="flex justify-between items-center py-2 border-b border-slate-50">
              <span className="text-slate-500 font-medium">Opened Date</span>
              <span className="text-slate-800 font-semibold">{openedDate.toLocaleDateString()}</span>
            </div>
            <div className="flex justify-between items-center py-2">
              <span className="text-slate-500 font-medium">Opened Time</span>
              <span className="text-slate-800 font-semibold">{openedDate.toLocaleTimeString()}</span>
            </div>
          </div>
        </div>

        {user?.role === 'ADMIN' && (
          <div className="flex justify-end">
            <button
              onClick={handleCloseSession}
              disabled={isClosing}
              className="py-3 px-6 bg-rose-600 hover:bg-rose-700 disabled:opacity-50 text-white font-bold rounded-xl transition-colors shadow-lg shadow-rose-600/30 flex items-center gap-2"
            >
              {isClosing ? (
                <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
              ) : (
                <>
                  <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
                  </svg>
                  Close Session
                </>
              )}
            </button>
          </div>
        )}
      </div>

      {closingSummary && (
        <ClosingSessionModal summary={closingSummary} onClose={() => setClosingSummary(null)} />
      )}
    </div>
  );
}
