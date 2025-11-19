const net = require('net');
const logger = require('../utils/logger');

const PORT = 3001;
const connections = [];

const server = net.createServer((socket) => {
  const clientId = `${socket.remoteAddress}:${socket.remotePort}`;
  connections.push(socket);
  
  logger.info(`[TCP Echo] Client connected: ${clientId}`);
  socket.write('Welcome to TCP Echo Server!\n');
  socket.write('Everything you type will be echoed back.\n\n');

  socket.on('data', (data) => {
    const message = data.toString();
    logger.info(`[TCP Echo] ${clientId}: ${message.trim()}`);
    
    // Echo back with prefix
    socket.write(`ECHO: ${message}`);
  });

  socket.on('end', () => {
    logger.info(`[TCP Echo] Client disconnected: ${clientId}`);
    const index = connections.indexOf(socket);
    if (index > -1) connections.splice(index, 1);
  });

  socket.on('error', (err) => {
    logger.error(`[TCP Echo] Socket error: ${err.message}`);
  });
});

server.listen(PORT, () => {
  logger.info(`[TCP Echo] Server listening on port ${PORT}`);
  logger.info(`[TCP Echo] Connect using: telnet localhost ${PORT}`);
});

server.on('error', (err) => {
  logger.error('[TCP Echo] Server error:', err);
});

// Graceful shutdown
process.on('SIGINT', () => {
  logger.info('[TCP Echo] Shutting down...');
  connections.forEach(socket => socket.end());
  server.close(() => {
    logger.info('[TCP Echo] Server closed');
    process.exit(0);
  });
});