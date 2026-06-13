import React from 'react';
import { useNavigate } from 'react-router-dom';
import { ClosingSummary } from '../../api/session.api';
import { useAuth } from '../../contexts/AuthContext';

interface ClosingSessionModalProps {
  summary: ClosingSummary;
  onClose: () => void;
}

export const ClosingSessionModal: React.FC<ClosingSessionModalProps> = ({ summary, onClose }) => {
  const navigate = useNavigate();
  const { logout } = useAuth();

  const handleDone = () => {
    logout();
    navigate('/login');
    onClose();
  };

  const handleViewReports = () => {
    navigate('/admin/reports');
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm">
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md overflow-hidden animate-in fade-in zoom-in duration-300">
        
        <div className="bg-emerald-500 px-6 py-8 text-center text-white">
          <div className="w-16 h-16 bg-white/20 rounded-full flex items-center justify-center mx-auto mb-4">
            <svg className="w-8 h-8 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" />
            </svg>
          </div>
          <h2 className="text-2xl font-black tracking-tight">Session Closed</h2>
          <p className="text-emerald-50 mt-1 font-medium">Great work today!</p>
        </div>

        <div className="p-6 space-y-6">
          <div className="space-y-4">
            <div className="flex justify-between items-center py-3 border-b border-slate-100">
              <span className="text-slate-500 font-medium">Total Revenue</span>
              <span className="text-xl font-bold text-slate-800">₹{summary.closingTotal.toFixed(2)}</span>
            </div>
            <div className="flex justify-between items-center py-3 border-b border-slate-100">
              <span className="text-slate-500 font-medium">Paid Orders</span>
              <span className="text-xl font-bold text-slate-800">{summary.paidOrderCount}</span>
            </div>
            <div className="flex justify-between items-center py-3 border-b border-slate-100">
              <span className="text-slate-500 font-medium">Avg Order Value</span>
              <span className="text-xl font-bold text-slate-800">₹{summary.averageOrderValue.toFixed(2)}</span>
            </div>
          </div>

          <div className="flex gap-3 pt-2">
            <button
              onClick={handleViewReports}
              className="flex-1 py-3 px-4 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold rounded-xl transition-colors"
            >
              View Reports
            </button>
            <button
              onClick={handleDone}
              className="flex-1 py-3 px-4 bg-emerald-500 hover:bg-emerald-600 text-white font-bold rounded-xl transition-colors shadow-lg shadow-emerald-500/30"
            >
              Done
            </button>
          </div>
        </div>

      </div>
    </div>
  );
};
