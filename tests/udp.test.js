const dgram = require('dgram');
const UDPServer = require('../udp/server');

describe('UDP Server Tests', () => {
  let server;
  const testPort = 9002;

  beforeAll((done) => {
    server = new UDPServer(testPort, 'localhost');
    server.start();
    setTimeout(done, 1000);
  });

  afterAll((done) => {
    server.shutdown();
    setTimeout(done, 1000);
  });

  test('should receive and respond to messages', (done) => {
    const client = dgram.createSocket('udp4');
    const testMessage = 'Hello UDP Server';

    client.on('message', (msg) => {
      const response = JSON.parse(msg.toString());
      expect(response.type).toBe('echo');
      expect(response.originalMessage).toBe(testMessage);
      client.close();
      done();
    });

    const buffer = Buffer.from(testMessage);
    client.send(buffer, testPort, 'localhost');
  });

  test('should handle /ping command', (done) => {
    const client = dgram.createSocket('udp4');

    client.on('message', (msg) => {
      const response = JSON.parse(msg.toString());
      expect(response.type).toBe('pong');
      expect(response.timestamp).toBeDefined();
      client.close();
      done();
    });

    const buffer = Buffer.from('/ping');
    client.send(buffer, testPort, 'localhost');
  });

  test('should handle /stats command', (done) => {
    const client = dgram.createSocket('udp4');

    client.on('message', (msg) => {
      const response = JSON.parse(msg.toString());
      expect(response.type).toBe('stats');
      expect(response.totalClients).toBeGreaterThanOrEqual(0);
      expect(response.totalMessages).toBeGreaterThanOrEqual(0);
      client.close();
      done();
    });

    const buffer = Buffer.from('/stats');
    client.send(buffer, testPort, 'localhost');
  });

  test('should track multiple clients', (done) => {
    const client1 = dgram.createSocket('udp4');
    const client2 = dgram.createSocket('udp4');
    
    let responsesReceived = 0;

    const onMessage = () => {
      responsesReceived++;
      if (responsesReceived === 2) {
        expect(server.getStats().activeClients).toBeGreaterThanOrEqual(2);
        client1.close();
        client2.close();
        done();
      }
    };

    client1.on('message', onMessage);
    client2.on('message', onMessage);

    client1.send(Buffer.from('Test 1'), testPort, 'localhost');
    client2.send(Buffer.from('Test 2'), testPort, 'localhost');
  });
});