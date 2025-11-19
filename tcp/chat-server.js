const net = require('net');
const config = require('../config/config');
const logger = require('../utils/logger');

class ChatServer {
  constructor(port, host) {
    // Use CHAT_PORT from config, not TCP_PORT
    this.port = port || process.env.CHAT_PORT || 3002;
    this.host = host || config.tcp.host;
    this.server = null;
    this.clients = new Map();
    this.clientCounter = 0;
  }

  start() {
    this.server = net.createServer((socket) => {
      this.handleNewClient(socket);
    });

    this.server.on('error', (err) => {
      if (err.code === 'EADDRINUSE') {
        logger.error(`Port ${this.port} is already in use. Please use a different port.`);
        logger.error(`You can set CHAT_PORT in your .env file`);
        process.exit(1);
      } else {
        logger.error('Server error:', err);
      }
    });

    this.server.listen(this.port, this.host, () => {
      logger.info(`Chat Server listening on ${this.host}:${this.port}`);
      logger.info(`Connect using: telnet localhost ${this.port}`);
    });

    process.on('SIGINT', () => this.shutdown());
  }

  handleNewClient(socket) {
    this.clientCounter++;
    const clientId = this.clientCounter;
    const clientInfo = {
      id: clientId,
      socket: socket,
      name: `User${clientId}`,
      address: `${socket.remoteAddress}:${socket.remotePort}`,
      joinedAt: new Date()
    };

    this.clients.set(clientId, clientInfo);
    
    logger.info(`${clientInfo.name} joined (${clientInfo.address})`);
    
    // Welcome message
    socket.write(`Welcome to the chat! You are ${clientInfo.name}\n`);
    socket.write(`Type /help for commands\n`);
    socket.write(`Active users: ${this.clients.size}\n\n`);

    // Broadcast to others
    this.broadcast(`${clientInfo.name} joined the chat\n`, clientId);

    // Handle messages
    socket.on('data', (data) => {
      this.handleMessage(clientId, data.toString().trim());
    });

    // Handle disconnect
    socket.on('end', () => {
      this.handleDisconnect(clientId);
    });

    socket.on('error', (err) => {
      logger.error(`Error for ${clientInfo.name}:`, err.message);
      this.handleDisconnect(clientId);
    });
  }

  handleMessage(clientId, message) {
    const client = this.clients.get(clientId);
    if (!client) return;

    // Handle commands
    if (message.startsWith('/')) {
      this.handleCommand(clientId, message);
      return;
    }

    // Broadcast message
    const formattedMessage = `[${client.name}]: ${message}\n`;
    logger.info(`${client.name}: ${message}`);
    this.broadcast(formattedMessage, clientId);
  }

  handleCommand(clientId, command) {
    const client = this.clients.get(clientId);
    const parts = command.split(' ');
    const cmd = parts[0].toLowerCase();

    switch (cmd) {
      case '/help':
        client.socket.write(`
Available commands:
/help - Show this help
/name <newname> - Change your name
/users - List all users
/whisper <user> <message> - Send private message
/quit - Leave the chat
\n`);
        break;

      case '/name':
        if (parts.length < 2) {
          client.socket.write('Usage: /name <newname>\n');
          return;
        }
        const oldName = client.name;
        const newName = parts.slice(1).join(' ');
        client.name = newName;
        this.broadcast(`${oldName} changed name to ${newName}\n`);
        break;

      case '/users':
        client.socket.write('\nActive users:\n');
        this.clients.forEach(c => {
          client.socket.write(`- ${c.name} (${c.address})\n`);
        });
        client.socket.write('\n');
        break;

      case '/whisper':
        if (parts.length < 3) {
          client.socket.write('Usage: /whisper <user> <message>\n');
          return;
        }
        const targetName = parts[1];
        const message = parts.slice(2).join(' ');
        this.sendWhisper(clientId, targetName, message);
        break;

      case '/quit':
        client.socket.end('Goodbye!\n');
        break;

      default:
        client.socket.write(`Unknown command: ${cmd}\n`);
    }
  }

  sendWhisper(fromId, toName, message) {
    const fromClient = this.clients.get(fromId);
    let found = false;

    this.clients.forEach(client => {
      if (client.name === toName) {
        client.socket.write(`[Whisper from ${fromClient.name}]: ${message}\n`);
        fromClient.socket.write(`[Whisper to ${toName}]: ${message}\n`);
        found = true;
      }
    });

    if (!found) {
      fromClient.socket.write(`User ${toName} not found\n`);
    }
  }

  broadcast(message, excludeClientId = null) {
    this.clients.forEach((client, id) => {
      if (id !== excludeClientId) {
        client.socket.write(message);
      }
    });
  }

  handleDisconnect(clientId) {
    const client = this.clients.get(clientId);
    if (!client) return;

    logger.info(`${client.name} left the chat`);
    this.broadcast(`${client.name} left the chat\n`, clientId);
    this.clients.delete(clientId);
  }

  shutdown() {
    logger.info('Shutting down chat server...');
    this.broadcast('Server is shutting down\n');
    
    this.clients.forEach(client => {
      client.socket.end();
    });

    this.server.close(() => {
      logger.info('Chat server closed');
      process.exit(0);
    });
  }
}

// Run if executed directly
if (require.main === module) {
  const chatServer = new ChatServer();
  chatServer.start();
}

module.exports = ChatServer;