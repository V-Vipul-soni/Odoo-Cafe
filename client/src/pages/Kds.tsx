import React from 'react';
import { useRealtimeOrders } from '../hooks/useRealtimeOrders';
import { SocketStatus } from '../components/common/SocketStatus';

export default function Kds() {
  useRealtimeOrders();
  
  return (
    <div className="p-4 bg-gray-900 min-h-screen text-white">
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-bold">Kitchen Display System</h1>
        <SocketStatus />
      </div>
      <div>KDS content placeholder</div>
    </div>
  );
}
