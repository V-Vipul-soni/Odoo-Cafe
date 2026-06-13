import React, { useState, useEffect } from 'react';
import { SocketStatus } from '../common/SocketStatus';

interface KDSHeaderProps {
  activeCount: number;
}

export const KDSHeader: React.FC<KDSHeaderProps> = ({ activeCount }) => {
  const [time, setTime] = useState(new Date());

  useEffect(() => {
    const timer = setInterval(() => setTime(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  const handleFullScreen = () => {
    if (!document.fullscreenElement) {
      document.documentElement.requestFullscreen().catch(err => {
        console.error(`Error attempting to enable fullscreen: ${err.message}`);
      });
    } else {
      if (document.exitFullscreen) {
        document.exitFullscreen();
      }
    }
  };

  return (
    <header className="bg-slate-900 border-b border-slate-800 px-6 py-4 flex items-center justify-between sticky top-0 z-50">
      <div className="flex items-center gap-6">
        <h1 className="text-2xl font-black tracking-widest text-slate-100 uppercase">
          Kitchen Display
        </h1>
        <div className="flex items-center gap-2 bg-slate-800 px-4 py-1.5 rounded-full border border-slate-700">
          <span className="text-sm font-bold text-slate-300">ACTIVE:</span>
          <span className="text-emerald-400 font-black">{activeCount}</span>
        </div>
      </div>

      <div className="flex items-center gap-8">
        <SocketStatus />
        
        <div className="text-2xl font-bold text-slate-200 tracking-wider font-mono">
          {time.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' })}
        </div>
        
        <button 
          onClick={handleFullScreen}
          className="p-2 text-slate-400 hover:text-white bg-slate-800 hover:bg-slate-700 rounded-lg transition-colors border border-slate-700"
          title="Toggle Fullscreen"
        >
          <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 8V4m0 0h4M4 4l5 5m11-1V4m0 0h-4m4 0l-5 5M4 16v4m0 0h4m-4 0l5-5m11 5l-5-5m5 5v-4m0 4h-4" />
          </svg>
        </button>
      </div>
    </header>
  );
};
