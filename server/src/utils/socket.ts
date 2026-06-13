import { Server } from 'socket.io';
import http from 'http';

let io: Server | null = null;

export const initSocket = (server: http.Server) => {
  io = new Server(server, {
    cors: { origin: '*' },
  });

  io.on('connection', (socket) => {
    console.log('Socket.IO Client connected:', socket.id);
    socket.on('disconnect', () => {
      console.log('Socket.IO Client disconnected:', socket.id);
    });
  });

  return io;
};

export const getIO = () => {
  if (!io) {
    console.warn('Socket.IO is not initialized yet!');
  }
  return io;
};
