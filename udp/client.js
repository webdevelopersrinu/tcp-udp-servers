const dgram = require('dgram');
const readline = require('readline');
const config = require('../config/config');
const logger = require('../utils/logger');

class UDPClient {
  constructor(port, host) {
    this.port = port || config.udp.port;
    this.host = host || config.udp.host;
    this.client = null;
    this.messagesSent = 0;
  }

  start() {
    this.client = dgram.createSocket('udp4');

    this.client.on('error', (err) => {
      logger.error('Client error:', err);
      this.client.close();
    });

    this.client.on('message', (msg, rinfo) => {
      this.handleResponse(msg, rinfo);
    });

    logger.info(`UDP Client started. Sending to ${this.host}:${this.port}`);
    this.startInputLoop();
  }

  handleResponse(msg, rinfo) {
    try {
      const data = JSON.parse(msg.toString());
      console.log('\n--- Server Response ---');
      console.log(JSON.stringify(data, null, 2));
      console.log('----------------------\n');
    } catch (err) {
      console.log('\n--- Server Response ---');
      console.log(msg.toString());
      console.log('----------------------\n');
    }
    process.stdout.write('> ');
  }

  sendMessage(message) {
    const buffer = Buffer.from(message);
    
    this.client.send(buffer, this.port, this.host, (err) => {
      if (err) {
        logger.error('Send error:', err);
      } else {
        this.messagesSent++;
        logger.info(`Message sent (${this.messagesSent})`);
      }
    });
  }

  startInputLoop() {
    const rl = readline.createInterface({
      input: process.stdin,
      output: process.stdout,
      prompt: '> '
    });

    console.log('\nUDP Client - Type your message and press Enter');
    console.log('Commands: /stats, /ping, /help, /time, /exit\n');
    rl.prompt();

    rl.on('line', (line) => {
      const input = line.trim();

      if (input.toLowerCase() === '/exit') {
        logger.info('Closing client...');
        this.client.close();
        rl.close();
        process.exit(0);
        return;
      }

      if (input) {
        this.sendMessage(input);
      }

      rl.prompt();
    });

    rl.on('close', () => {
      this.client.close();
      process.exit(0);
    });
  }
}

// Run if executed directly
if (require.main === module) {
  const client = new UDPClient();
  client.start();
}

module.exports = UDPClient;