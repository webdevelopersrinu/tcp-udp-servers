# TCP/UDP Servers in Node.js

A comprehensive guide and implementation of TCP and UDP servers using Node.js built-in modules (`net` and `dgram`).

## 📋 Table of Contents

- [Overview](#overview)
- [Features](#features)
- [Prerequisites](#prerequisites)
- [Installation](#installation)
- [Project Structure](#project-structure)
- [Usage](#usage)
- [TCP Server](#tcp-server)
- [UDP Server](#udp-server)
- [Examples](#examples)
- [Configuration](#configuration)
- [API Reference](#api-reference)
- [Testing](#testing)
- [Contributing](#contributing)

## 🌟 Overview

This project demonstrates how to create both TCP and UDP servers in Node.js, showcasing:
- Connection-oriented TCP servers for reliable communication
- Connectionless UDP servers for fast, lightweight data transfer
- Real-world examples including chat servers and broadcast systems

## ✨ Features

- ✅ TCP Echo Server
- ✅ TCP Chat Server (Multi-client)
- ✅ UDP Server with broadcast support
- ✅ Error handling and logging
- ✅ Client examples for testing
- ✅ Environment-based configuration
- ✅ Graceful shutdown handling

## 📦 Prerequisites

- Node.js >= 14.x
- npm or yarn

## 🚀 Installation
```bash
# Clone the repository
git clone https://github.com/webdevelopersrinu/tcp-udp-servers.git
cd tcp-udp-servers

# Install dependencies
npm install

# Copy environment example
cp .env.example .env
```

## 📁 Project Structure
```
tcp-udp-servers/
├── README.md                 # Project documentation
├── package.json              # Dependencies and scripts
├── .gitignore               # Git ignore rules
├── .env.example             # Environment variables template
│
├── config/
│   └── config.js            # Centralized configuration
│
├── tcp/
│   ├── server.js            # Basic TCP server
│   ├── client.js            # TCP client for testing
│   └── chat-server.js       # Multi-client chat server
│
├── udp/
│   ├── server.js            # Basic UDP server
│   └── client.js            # UDP client for testing
│
├── examples/
│   ├── tcp-echo-server.js   # TCP echo example
│   ├── udp-broadcast-server.js  # UDP broadcast example
│   └── multi-client-chat.js # Advanced chat example
│
├── utils/
│   ├── logger.js            # Logging utility
│   └── helpers.js           # Helper functions
│
└── tests/
    ├── tcp.test.js          # TCP tests
    └── udp.test.js          # UDP tests
```

## 🎯 Usage

### Start TCP Server
```bash
# Basic TCP server
npm run tcp:server

# TCP Chat server
npm run tcp:chat

# TCP client (in another terminal)
npm run tcp:client
```

### Start UDP Server
```bash
# UDP server
npm run udp:server

# UDP client (in another terminal)
npm run udp:client
```

## 🔌 TCP Server

### Basic TCP Server
```javascript
const net = require('net');

const server = net.createServer((socket) => {
  console.log('Client connected');
  
  socket.on('data', (data) => {
    socket.write(`Echo: ${data}`);
  });
});

server.listen(3000);
```

**Features:**
- Connection-oriented protocol
- Reliable, ordered data delivery
- Built-in flow control
- Error detection and retransmission

**Use Cases:**
- HTTP servers
- Database connections
- File transfers
- Real-time messaging

## 📡 UDP Server

### Basic UDP Server
```javascript
const dgram = require('dgram');

const server = dgram.createSocket('udp4');

server.on('message', (msg, rinfo) => {
  console.log(`Message from ${rinfo.address}:${rinfo.port}`);
});

server.bind(4000);
```

**Features:**
- Connectionless protocol
- Faster, lower overhead
- No delivery guarantee
- No ordering guarantee

**Use Cases:**
- Video/audio streaming
- Online gaming
- DNS queries
- IoT sensor data

## 📚 Examples

### 1. TCP Echo Server
```bash
npm run example:tcp-echo
```

Demonstrates basic request-response pattern.

### 2. UDP Broadcast Server
```bash
npm run example:udp-broadcast
```

Shows how to broadcast messages to multiple clients.

### 3. Multi-Client Chat
```bash
npm run example:chat
```

Full-featured chat server with multiple client support.

## ⚙️ Configuration

Edit `.env` file:
```env
# TCP Configuration
TCP_PORT=3000
TCP_HOST=0.0.0.0

# UDP Configuration
UDP_PORT=4000
UDP_HOST=0.0.0.0

# General
LOG_LEVEL=info
MAX_CONNECTIONS=100
```

## 📖 API Reference

### TCP Server Methods

| Method | Description |
|--------|-------------|
| `server.listen(port, callback)` | Start listening on port |
| `server.close(callback)` | Stop accepting connections |
| `socket.write(data)` | Send data to client |
| `socket.end()` | Close connection |

### UDP Server Methods

| Method | Description |
|--------|-------------|
| `server.bind(port, address)` | Bind to port and address |
| `server.send(msg, port, address, callback)` | Send datagram |
| `server.close()` | Close socket |

### Events

**TCP Socket Events:**
- `data` - Received data
- `end` - Connection closed
- `error` - Error occurred
- `timeout` - Idle timeout

**UDP Socket Events:**
- `message` - Received message
- `listening` - Started listening
- `error` - Error occurred

## 🧪 Testing
```bash
# Run all tests
npm test

# Test TCP only
npm run test:tcp

# Test UDP only
npm run test:udp

# Watch mode
npm run test:watch
```

## 📊 Performance Comparison

| Feature | TCP | UDP |
|---------|-----|-----|
| Connection | Required | Not required |
| Reliability | High | Low |
| Speed | Moderate | Fast |
| Ordering | Guaranteed | Not guaranteed |
| Overhead | Higher | Lower |
| Use Case | Data integrity critical | Speed critical |

## 🛠️ Development
```bash
# Install dev dependencies
npm install --save-dev nodemon

# Run in development mode
npm run dev:tcp
npm run dev:udp
```

## 🔒 Security Considerations

- Use TLS for TCP (upgrade to `tls` module)
- Validate all incoming data
- Implement rate limiting
- Set connection timeouts
- Handle DOS attacks
- Use firewall rules

## 📝 Code Examples

### Handling Multiple TCP Clients
```javascript
const clients = new Set();

server.on('connection', (socket) => {
  clients.add(socket);
  
  socket.on('close', () => {
    clients.delete(socket);
  });
});
```

### UDP Broadcast
```javascript
server.on('message', (msg, rinfo) => {
  // Broadcast to all clients
  clients.forEach(client => {
    server.send(msg, client.port, client.address);
  });
});
```

## 🐛 Troubleshooting

### Common Issues

**Port already in use:**
```bash
# Find process using port
lsof -i :3000

# Kill process
kill -9 <PID>
```

**Connection timeout:**
- Check firewall settings
- Verify server is running
- Confirm correct port/host

**UDP packet loss:**
- Increase buffer size
- Implement retry logic
- Check network congestion

## 🤝 Contributing

1. Fork the repository
2. Create feature branch (`git checkout -b feature/amazing-feature`)
3. Commit changes (`git commit -m 'Add amazing feature'`)
4. Push to branch (`git push origin feature/amazing-feature`)
5. Open Pull Request

## 📄 License

MIT License - see LICENSE file for details

## 👥 Authors

- Srinu Desetti - Initial work

## 🙏 Acknowledgments

- Node.js documentation
- Community contributors

## 📞 Support

For issues and questions:
- Open an issue on GitHub
- Email: webdeveloper.srinu9@gmail.com

## 🔗 Useful Links

- [Node.js Net Module](https://nodejs.org/api/net.html)
- [Node.js Dgram Module](https://nodejs.org/api/dgram.html)
- [TCP/IP Protocol](https://en.wikipedia.org/wiki/Transmission_Control_Protocol)
- [UDP Protocol](https://en.wikipedia.org/wiki/User_Datagram_Protocol)

---

**Happy Coding! 🚀**