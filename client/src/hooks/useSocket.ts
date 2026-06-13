import { useEffect, useRef, useState } from 'react';
import { io, Socket } from 'socket.io-client';
import { config } from '../config/env';

// Singleton instance to prevent multiple connections
let socketInstance: Socket | null = null;

type RoomConfig = 
  | 'kds' 
  | { type: 'table'; tableId: string } 
  | { type: 'session'; sessionId: string };

interface UseSocketProps {
  room?: RoomConfig;
}

export const useSocket = ({ room }: UseSocketProps = {}) => {
  const [isConnected, setIsConnected] = useState(false);
  const socketRef = useRef<Socket | null>(null);

  useEffect(() => {
    // 1. Initialize singleton if it doesn't exist
    if (!socketInstance) {
      // Derive socket URL from apiUrl (remove /api if it exists)
      const socketUrl = config.apiUrl.replace(/\/api$/, '');
      
      socketInstance = io(socketUrl, {
        reconnection: true,
        reconnectionAttempts: Infinity,
        reconnectionDelay: 1000,
        reconnectionDelayMax: 5000,
        transports: ['websocket', 'polling'] // Try websocket first
      });
    }

    socketRef.current = socketInstance;
    
    // Initial state
    setIsConnected(socketInstance.connected);

    const handleConnect = () => {
      setIsConnected(true);
      joinRoom();
    };

    const handleDisconnect = () => {
      setIsConnected(false);
    };

    const joinRoom = () => {
      if (!socketInstance || !room) return;
      
      if (room === 'kds') {
        socketInstance.emit('join:kds');
      } else if (room.type === 'table') {
        socketInstance.emit('join:table', { tableId: room.tableId });
      } else if (room.type === 'session') {
        socketInstance.emit('join:session', { sessionId: room.sessionId });
      }
    };

    const leaveRoom = () => {
      if (!socketInstance || !room) return;
      
      // KDS doesn't have an explicit leave event in the backend requirement, but table does
      if (typeof room !== 'string' && room.type === 'table') {
        socketInstance.emit('leave:table', { tableId: room.tableId });
      }
    };

    // Attach listeners
    socketInstance.on('connect', handleConnect);
    socketInstance.on('disconnect', handleDisconnect);

    // If already connected, join immediately
    if (socketInstance.connected) {
      joinRoom();
    }

    // Cleanup: leave room on unmount, but DO NOT disconnect the singleton socket
    return () => {
      leaveRoom();
      if (socketInstance) {
        socketInstance.off('connect', handleConnect);
        socketInstance.off('disconnect', handleDisconnect);
      }
    };
  }, [room]); // Re-run if room prop changes

  return { socket: socketRef.current, isConnected };
};
