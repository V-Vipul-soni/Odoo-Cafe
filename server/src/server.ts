/// <reference path="./types/express.d.ts" />
import 'dotenv/config';
import http from 'http';
import app from './app';
import { initSocket } from './sockets/index';

const PORT = process.env.PORT || 4000;

const server = http.createServer(app);

// Initialize Socket.IO and attach to server
initSocket(server);

server.listen(PORT, () => {
  console.log(`Server is running on port ${PORT}`);
});
