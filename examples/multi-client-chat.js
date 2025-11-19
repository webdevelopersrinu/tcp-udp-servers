const net = require('net');
const logger = require('../utils/logger');

const PORT = 3002;
const clients = new Map();
let clientIdCounter = 0;

const server = net.createServer((socket) => {
  const clientId = ++clientIdCounter;
  const clientName = `User${clientId}`;
  
  clients.set(clientId, {
    socket: socket,
    name: clientName,
    address: `${socket.remoteAddress}:${socket.remotePort}`,
    joinedAt: new Date()
  });

  logger.info(`[Multi-Chat] ${clientName} joined from ${clients.get(clientId).address}`);
  
  // Welcome message
  socket.write(`=================================\n`);
  socket.write(`Welcome to Multi-Client Chat!\n`);
  socket.write(`You are: ${clientName}\n`);
  socket.write(`Active users: ${clients.size}\n`);
  socket.write(`=================================\n\n`);

  // Broadcast join
  broadcast(`>>> ${clientName} joined the chat <<<\n`, clientId);

  // Handle messages
  socket.on('data', (data) => {
    const message = data.toString().trim();
    
    if (message.toLowerCase() === '/quit') {
      socket.write('Goodbye!\n');
      socket.end();
      return;
    }

    if (message.toLowerCase() === '/users') {
      socket.write('\n--- Active Users ---\n');
      clients.forEach((client, id) => {
        socket.write(`${client.name} - ${client.address}\n`);
      });
      socket.write('-------------------\n\n');
      return;
    }

    logger.info(`[Multi-Chat] ${clientName}: ${message}`);
    broadcast(`[${clientName}]: ${message}\n`, clientId);
  });

  // Handle disconnect
  socket.on('end', () => {
    logger.info(`[Multi-Chat] ${clientName} left`);
    broadcast(`<<< ${clientName} left the chat >>>\n`, clientId);
    clients.delete(clientId);
  });

  socket.on('error', (err) => {
    logger.error(`[Multi-Chat] Error for ${clientName}:`, err.message);
    clients.delete(clientId);
  });
});

function broadcast(message, excludeClientId = null) {
  clients.forEach((client, id) => {
    if (id !== excludeClientId && client.socket.writable) {
      client.socket.write(message);
    }
  });
}

server.listen(PORT, () => {
  logger.info(`[Multi-Chat] Server listening on port ${PORT}`);
  logger.info(`[Multi-Chat] Connect using: telnet localhost ${PORT}`);
});

// Graceful shutdown
process.on('SIGINT', () => {
  logger.info('[Multi-Chat] Shutting down...');
  broadcast('>>> Server is shutting down <<<\n');
  
  clients.forEach((client) => {
    client.socket.end();
  });

  server.close(() => {
    logger.info('[Multi-Chat] Server closed');
    process.exit(0);
  });
});