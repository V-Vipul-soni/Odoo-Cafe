import { Server } from 'socket.io';
import http from 'http';

let io: Server | null = null;

export const initSocket = (server: http.Server) => {
  io = new Server(server, {
    cors: { 
      origin: process.env.CLIENT_ORIGIN || '*', 
      methods: ["GET", "POST"] 
    }
  });

  io.on('connection', (socket) => {
    // console.log(`Client connected: ${socket.id}`);

    socket.on('join:kds', () => {
      socket.join('kds');
      console.log(`KDS client joined: ${socket.id}`);
    });

    socket.on('join:table', (data: { tableId: string }) => {
      if (data?.tableId) {
        socket.join(`pos:${data.tableId}`);
        console.log(`POS client joined table ${data.tableId} (socket: ${socket.id})`);
      }
    });

    socket.on('leave:table', (data: { tableId: string }) => {
      if (data?.tableId) {
        socket.leave(`pos:${data.tableId}`);
        // console.log(`POS client left table ${data.tableId} (socket: ${socket.id})`);
      }
    });

    socket.on('join:session', (data: { sessionId: string }) => {
      if (data?.sessionId) {
        socket.join(`session:${data.sessionId}`);
      }
    });

    socket.on('disconnect', () => {
      // console.log(`Client disconnected: ${socket.id}`);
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
