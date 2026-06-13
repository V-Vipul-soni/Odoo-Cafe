import React from 'react';
import { useSocket } from '../../hooks/useSocket';

export const SocketStatus: React.FC = () => {
  // We just use the global connection state here, no need to join a specific room
  const { isConnected } = useSocket();

  return (
    <div className="flex items-center space-x-2 text-sm font-medium">
      <div className="relative flex h-3 w-3">
        {!isConnected && (
          <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-red-400 opacity-75"></span>
        )}
        <span
          className={`relative inline-flex rounded-full h-3 w-3 ${
            isConnected ? 'bg-green-500' : 'bg-red-500'
          }`}
        ></span>
      </div>
      <span className={isConnected ? 'text-green-700' : 'text-red-600'}>
        {isConnected ? 'Live' : 'Reconnecting...'}
      </span>
    </div>
  );
};
