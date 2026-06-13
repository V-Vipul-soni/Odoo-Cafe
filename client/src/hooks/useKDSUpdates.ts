import { useEffect } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import { useSocket } from './useSocket';
import { KDSOrderPayload, OrderStatusPayload, ItemStatusPayload } from '../types/socket.types';

export const useKDSUpdates = () => {
  const { socket, isConnected } = useSocket({ room: 'kds' });
  const queryClient = useQueryClient();

  useEffect(() => {
    if (!socket) return;

    const handleOrderNew = (newOrder: KDSOrderPayload) => {
      queryClient.setQueryData(['kds', 'orders'], (oldData: KDSOrderPayload[] | undefined) => {
        if (!oldData) return [newOrder];
        if (oldData.some(o => o.orderId === newOrder.orderId)) return oldData;
        return [newOrder, ...oldData]; // Prepend new orders to TO COOK
      });
    };

    const handleOrderStatusUpdated = (payload: OrderStatusPayload) => {
      queryClient.setQueryData(['kds', 'orders'], (oldData: KDSOrderPayload[] | undefined) => {
        if (!oldData) return [];
        return oldData.map(order => 
          order.orderId === payload.orderId 
            ? { ...order, status: payload.status }
            : order
        );
      });
    };

    const handleItemStatusUpdated = (payload: ItemStatusPayload) => {
      queryClient.setQueryData(['kds', 'orders'], (oldData: KDSOrderPayload[] | undefined) => {
        if (!oldData) return [];
        return oldData.map(order => {
          if (order.orderId === payload.orderId) {
            return {
              ...order,
              items: order.items.map(item => 
                item.id === payload.itemId 
                  ? { ...item, kdsStatus: payload.kdsStatus }
                  : item
              )
            };
          }
          return order;
        });
      });
    };

    const handleReconnect = () => {
      queryClient.invalidateQueries({ queryKey: ['kds', 'orders'] });
    };

    socket.on('order:new', handleOrderNew);
    socket.on('order:status_updated', handleOrderStatusUpdated);
    socket.on('item:status_updated', handleItemStatusUpdated);
    socket.io.on('reconnect', handleReconnect);

    return () => {
      socket.off('order:new', handleOrderNew);
      socket.off('order:status_updated', handleOrderStatusUpdated);
      socket.off('item:status_updated', handleItemStatusUpdated);
      socket.io.off('reconnect', handleReconnect);
    };
  }, [socket, queryClient]);

  return { isConnected };
};
