import { useEffect } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import { useSocket } from './useSocket';
import { TableStatusPayload } from '../types/socket.types';

export const useRealtimeTables = () => {
  // Global connection for the floor plan, no specific room needed 
  // since table status updates are emitted globally.
  const { socket, isConnected } = useSocket();
  const queryClient = useQueryClient();

  useEffect(() => {
    if (!socket) return;

    const handleTableStatusUpdated = (payload: TableStatusPayload) => {
      // Optimitiscally update the floors cache
      queryClient.setQueryData(['floors'], (oldData: any[]) => {
        if (!oldData) return [];
        return oldData.map(floor => ({
          ...floor,
          tables: floor.tables.map((table: any) => 
            table.id === payload.tableId 
              ? { ...table, status: payload.status }
              : table
          )
        }));
      });
    };

    const handleReconnect = () => {
      queryClient.invalidateQueries({ queryKey: ['floors'] });
    };

    socket.on('table:status_updated', handleTableStatusUpdated);
    socket.io.on('reconnect', handleReconnect);

    return () => {
      socket.off('table:status_updated', handleTableStatusUpdated);
      socket.io.off('reconnect', handleReconnect);
    };
  }, [socket, queryClient]);

  return { isConnected };
};
