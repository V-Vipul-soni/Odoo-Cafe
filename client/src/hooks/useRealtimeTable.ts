import { useEffect } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import toast from 'react-hot-toast';
import { useSocket } from './useSocket';
import { OrderStatusPayload } from '../types/socket.types';

export const useRealtimeTable = (tableId?: string) => {
  // Only connect to table room if tableId is provided
  const { socket, isConnected } = useSocket(tableId ? { room: { type: 'table', tableId } } : {});
  const queryClient = useQueryClient();

  useEffect(() => {
    if (!socket || !tableId) return;

    const handleOrderStatusUpdated = (payload: OrderStatusPayload) => {
      // If the kitchen marked the order ready, alert the POS
      if (payload.status === 'READY') {
        toast.success('Order is ready for payment!', {
          duration: 5000,
          icon: '🛎️'
        });
      }

      // Invalidate the orders query so the POS fetches the latest status
      queryClient.invalidateQueries({ queryKey: ['orders'] });
    };

    const handleReconnect = () => {
      queryClient.invalidateQueries({ queryKey: ['orders'] });
    };

    socket.on('order:status_updated', handleOrderStatusUpdated);
    socket.io.on('reconnect', handleReconnect);

    return () => {
      socket.off('order:status_updated', handleOrderStatusUpdated);
      socket.io.off('reconnect', handleReconnect);
    };
  }, [socket, tableId, queryClient]);

  return { isConnected };
};
