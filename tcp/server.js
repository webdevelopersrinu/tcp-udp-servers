const net = require('net');
const config = require('../config/config');
const logger = require('../utils/logger');

class TCPServer {
  constructor(port, host) {
    this.port = port || config.tcp.port;
    this.host = host || config.tcp.host;
    this.server = null;
    this.connections = new Set();
  }

  start() {
    this.server = net.createServer((socket) => {
      this.handleConnection(socket);
    });

    this.server.on('error', (err) => {
      logger.error('Server error:', err);
    });

    this.server.listen(this.port, this.host, () => {
      logger.info(`TCP Server listening on ${this.host}:${this.port}`);
    });

    // Graceful shutdown
    process.on('SIGINT', () => this.shutdown());
    process.on('SIGTERM', () => this.shutdown());
  }

  handleConnection(socket) {
    const clientId = `${socket.remoteAddress}:${socket.remotePort}`;
    this.connections.add(socket);
    
    logger.info(`Client connected: ${clientId} (Total: ${this.connections.size})`);

    // Set timeout
    socket.setTimeout(config.tcp.timeout);

    // Handle incoming data
    socket.on('data', (data) => {
      logger.info(`Received from ${clientId}: ${data.toString()}`);
      
      // Echo back with timestamp
      const response = `[${new Date().toISOString()}] Echo: ${data.toString()}`;
      socket.write(response);
    });

    // Handle client disconnect
    socket.on('end', () => {
      logger.info(`Client disconnected: ${clientId}`);
      this.connections.delete(socket);
    });

    // Handle errors
    socket.on('error', (err) => {
      logger.error(`Socket error for ${clientId}:`, err.message);
      this.connections.delete(socket);
    });

    // Handle timeout
    socket.on('timeout', () => {
      logger.warn(`Connection timeout for ${clientId}`);
      socket.end('Connection timeout\n');
      this.connections.delete(socket);
    });
  }

  shutdown() {
    logger.info('Shutting down server...');
    
    // Close all connections
    this.connections.forEach(socket => {
      socket.end('Server shutting down\n');
    });

    // Close server
    this.server.close(() => {
      logger.info('Server closed');
      process.exit(0);
    });

    // Force close after 10 seconds
    setTimeout(() => {
      logger.error('Forced shutdown');
      process.exit(1);
    }, 10000);
  }

  getStats() {
    return {
      activeConnections: this.connections.size,
      port: this.port,
      host: this.host
    };
  }
}

// Run if executed directly
if (require.main === module) {
  const server = new TCPServer();
  server.start();
}

module.exports = TCPServer;