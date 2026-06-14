import React from 'react';
import { Outlet, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';
import { LogOut, Home, Settings } from 'lucide-react';

export default function AdminLayout() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const isDashboard = location.pathname === '/admin';

  return (
    <div className="min-h-screen bg-background-light flex flex-col font-sans">
      {/* Top Navigation Bar */}
      <div className="bg-white/80 backdrop-blur-xl shadow-sm border-b border-slate-200/60 sticky top-0 z-50">
        <div className="px-8 py-4 flex items-center justify-between max-w-[1600px] mx-auto w-full">
          <div className="flex items-center gap-4">
            <div className="w-10 h-10 bg-primary-600 rounded-xl flex items-center justify-center shadow-soft">
              <Settings className="w-6 h-6 text-white" />
            </div>
            <div>
              <h1 className="text-xl font-black text-slate-900 tracking-tight leading-tight">Admin Console</h1>
              <p className="text-xs font-semibold text-slate-500">System Management</p>
            </div>
          </div>

          <div className="flex items-center gap-4">
            {!isDashboard && (
              <button
                onClick={() => navigate('/admin')}
                className="hidden sm:flex items-center gap-2 px-4 py-2 rounded-full bg-slate-100 text-slate-700 font-bold hover:bg-slate-200 transition-colors"
              >
                <Home className="w-4 h-4" />
                Dashboard
              </button>
            )}

            <div className="flex items-center gap-3 pl-4 border-l border-slate-200">
              <div className="text-right hidden sm:block">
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
      </div>

      {/* Main Content Area */}
      <div className="flex-1 w-full max-w-[1600px] mx-auto relative overflow-hidden">
        {/* Background decorative blob */}
        <div className="absolute top-[-20%] left-[-10%] w-[50%] h-[50%] rounded-full bg-primary-200/20 blur-3xl mix-blend-multiply pointer-events-none -z-10" />
        
        <div className="h-full overflow-y-auto">
          <Outlet />
        </div>
      </div>
    </div>
  );
}
