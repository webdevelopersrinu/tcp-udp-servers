const dgram = require('dgram');
const logger = require('../utils/logger');

const PORT = 4001;
const server = dgram.createSocket('udp4');
const clients = new Map();

server.on('error', (err) => {
  logger.error('[UDP Broadcast] Error:', err);
  server.close();
});

server.on('message', (msg, rinfo) => {
  const clientKey = `${rinfo.address}:${rinfo.port}`;
  const message = msg.toString().trim();

  // Register client
  if (!clients.has(clientKey)) {
    clients.set(clientKey, { address: rinfo.address, port: rinfo.port });
    logger.info(`[UDP Broadcast] New client registered: ${clientKey}`);
  }

  logger.info(`[UDP Broadcast] Received from ${clientKey}: ${message}`);

  // Broadcast to all clients
  const broadcastMsg = `[Broadcast from ${clientKey}]: ${message}`;
  const buffer = Buffer.from(broadcastMsg);

  clients.forEach((client, key) => {
    server.send(buffer, client.port, client.address, (err) => {
      if (err) {
        logger.error(`[UDP Broadcast] Send error to ${key}:`, err);
      }
    });
  });

  logger.info(`[UDP Broadcast] Broadcasted to ${clients.size} clients`);
});

server.on('listening', () => {
  const address = server.address();
  logger.info(`[UDP Broadcast] Server listening on ${address.address}:${address.port}`);
  logger.info(`[UDP Broadcast] Send messages using UDP client on port ${PORT}`);
});

server.bind(PORT);

// Periodic broadcast
setInterval(() => {
  if (clients.size > 0) {
    const announcement = `[Server]: ${clients.size} clients connected at ${new Date().toISOString()}`;
    const buffer = Buffer.from(announcement);
    
    clients.forEach((client) => {
      server.send(buffer, client.port, client.address);
    });
  }
}, 30000); // Every 30 seconds

// Graceful shutdown
process.on('SIGINT', () => {
  logger.info('[UDP Broadcast] Shutting down...');
  
  const shutdownMsg = Buffer.from('[Server]: Server is shutting down');
  clients.forEach((client) => {
    server.send(shutdownMsg, client.port, client.address);
  });

  setTimeout(() => {
    server.close(() => {
      logger.info('[UDP Broadcast] Server closed');
      process.exit(0);
    });
  }, 1000);
});