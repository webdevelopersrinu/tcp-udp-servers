const dgram = require('dgram');
const config = require('../config/config');
const logger = require('../utils/logger');

class UDPServer {
  constructor(port, host) {
    this.port = port || config.udp.port;
    this.host = host || config.udp.host;
    this.server = null;
    this.clients = new Map();
    this.messageCount = 0;
  }

  start() {
    this.server = dgram.createSocket('udp4');

    this.server.on('error', (err) => {
      logger.error('Server error:', err);
      this.server.close();
    });

    this.server.on('message', (msg, rinfo) => {
      this.handleMessage(msg, rinfo);
    });

    this.server.on('listening', () => {
      const address = this.server.address();
      logger.info(`UDP Server listening on ${address.address}:${address.port}`);
    });

    this.server.bind(this.port, this.host);

    // Graceful shutdown
    process.on('SIGINT', () => this.shutdown());
    process.on('SIGTERM', () => this.shutdown());
  }

  handleMessage(msg, rinfo) {
    this.messageCount++;
    const clientKey = `${rinfo.address}:${rinfo.port}`;
    
    // Track client
    if (!this.clients.has(clientKey)) {
      this.clients.set(clientKey, {
        address: rinfo.address,
        port: rinfo.port,
        firstSeen: new Date(),
        messageCount: 0
      });
      logger.info(`New client: ${clientKey}`);
    }

    const client = this.clients.get(clientKey);
    client.messageCount++;
    client.lastSeen = new Date();

    logger.info(`Received ${msg.length} bytes from ${clientKey}: ${msg.toString()}`);

    // Process message
    const response = this.processMessage(msg, rinfo);

    // Send response
    this.server.send(response, rinfo.port, rinfo.address, (err) => {
      if (err) {
        logger.error('Send error:', err);
      } else {
        logger.info(`Sent response to ${clientKey}`);
      }
    });
  }

  processMessage(msg, rinfo) {
    const message = msg.toString().trim();
    const timestamp = new Date().toISOString();

    // Handle special commands
    if (message.startsWith('/')) {
      return this.handleCommand(message, rinfo);
    }

    // Echo with metadata
    const response = JSON.stringify({
      type: 'echo',
      timestamp: timestamp,
      originalMessage: message,
      clientAddress: `${rinfo.address}:${rinfo.port}`,
      serverMessageCount: this.messageCount
    });

    return Buffer.from(response);
  }

  handleCommand(command, rinfo) {
    const clientKey = `${rinfo.address}:${rinfo.port}`;
    
    switch (command.toLowerCase()) {
      case '/stats':
        return Buffer.from(JSON.stringify({
          type: 'stats',
          totalClients: this.clients.size,
          totalMessages: this.messageCount,
          yourMessages: this.clients.get(clientKey)?.messageCount || 0
        }));

      case '/ping':
        return Buffer.from(JSON.stringify({
          type: 'pong',
          timestamp: new Date().toISOString()
        }));

      case '/help':
        return Buffer.from(JSON.stringify({
          type: 'help',
          commands: ['/stats', '/ping', '/help', '/time']
        }));

      case '/time':
        return Buffer.from(JSON.stringify({
          type: 'time',
          serverTime: new Date().toISOString()
        }));

      default:
        return Buffer.from(JSON.stringify({
          type: 'error',
          message: 'Unknown command'
        }));
    }
  }

  broadcast(message, excludeClient = null) {
    const buffer = Buffer.from(message);
    
    this.clients.forEach((client, key) => {
      if (key !== excludeClient) {
        this.server.send(buffer, client.port, client.address, (err) => {
          if (err) logger.error(`Broadcast error to ${key}:`, err);
        });
      }
    });
  }

  getStats() {
    return {
      activeClients: this.clients.size,
      totalMessages: this.messageCount,
      port: this.port,
      host: this.host
    };
  }

  shutdown() {
    logger.info('Shutting down UDP server...');
    
    // Notify clients
    const shutdownMsg = Buffer.from(JSON.stringify({
      type: 'shutdown',
      message: 'Server is shutting down'
    }));

    this.clients.forEach(client => {
      this.server.send(shutdownMsg, client.port, client.address);
    });

    setTimeout(() => {
      this.server.close(() => {
        logger.info('UDP server closed');
        process.exit(0);
      });
    }, 1000);
  }
}

// Run if executed directly
if (require.main === module) {
  const server = new UDPServer();
  server.start();
}

module.exports = UDPServer;