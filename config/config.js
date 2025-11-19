require('dotenv').config();

module.exports = {
  tcp: {
    port: process.env.TCP_PORT || 3000,
    host: process.env.TCP_HOST || '0.0.0.0',
    timeout: process.env.TIMEOUT || 30000,
    maxConnections: process.env.MAX_CONNECTIONS || 100
  },
  udp: {
    port: process.env.UDP_PORT || 4000,
    host: process.env.UDP_HOST || '0.0.0.0',
    bufferSize: 65536
  },
  app: {
    env: process.env.NODE_ENV || 'development',
    logLevel: process.env.LOG_LEVEL || 'info'
  }
};