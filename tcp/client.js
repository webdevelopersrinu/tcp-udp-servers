const net = require('net');
const readline = require('readline');
const config = require('../config/config');
const logger = require('../utils/logger');

class TCPClient {
  constructor(port, host) {
    this.port = port || config.tcp.port;
    this.host = host || config.tcp.host;
    this.client = null;
    this.connected = false;
  }

  connect() {
    this.client = net.connect({
      port: this.port,
      host: this.host
    }, () => {
      this.connected = true;
      logger.info(`Connected to server at ${this.host}:${this.port}`);
      this.startInputLoop();
    });

    this.client.on('data', (data) => {
      console.log('\n' + data.toString());
      process.stdout.write('> ');
    });

    this.client.on('end', () => {
      logger.info('Disconnected from server');
      this.connected = false;
      process.exit(0);
    });

    this.client.on('error', (err) => {
      logger.error('Connection error:', err.message);
      process.exit(1);
    });
  }

  startInputLoop() {
    const rl = readline.createInterface({
      input: process.stdin,
      output: process.stdout,
      prompt: '> '
    });

    console.log('\nType your message and press Enter (type "exit" to quit)\n');
    rl.prompt();

    rl.on('line', (line) => {
      const input = line.trim();

      if (input.toLowerCase() === 'exit') {
        logger.info('Closing connection...');
        this.client.end();
        rl.close();
        return;
      }

      if (input && this.connected) {
        this.client.write(input);
      }

      rl.prompt();
    });

    rl.on('close', () => {
      if (this.connected) {
        this.client.end();
      }
      process.exit(0);
    });
  }
}

// Run if executed directly
if (require.main === module) {
  const client = new TCPClient();
  client.connect();
}

module.exports = TCPClient;