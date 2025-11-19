const net = require('net');
const TCPServer = require('../tcp/server');

describe('TCP Server Tests', () => {
  let server;
  const testPort = 9001;

  beforeAll((done) => {
    server = new TCPServer(testPort, 'localhost');
    server.start();
    setTimeout(done, 1000);
  });

  afterAll((done) => {
    server.shutdown();
    setTimeout(done, 1000);
  });

  test('should accept client connections', (done) => {
    const client = net.connect({ port: testPort }, () => {
      expect(client.remotePort).toBe(testPort);
      client.end();
      done();
    });
  });

  test('should echo messages back to client', (done) => {
    const testMessage = 'Hello TCP Server';
    const client = net.connect({ port: testPort }, () => {
      client.write(testMessage);
    });

    client.on('data', (data) => {
      const response = data.toString();
      expect(response).toContain('Echo');
      expect(response).toContain(testMessage);
      client.end();
      done();
    });
  });

  test('should handle multiple clients', (done) => {
    const client1 = net.connect({ port: testPort });
    const client2 = net.connect({ port: testPort });
    
    let connectedCount = 0;
    
    const onConnect = () => {
      connectedCount++;
      if (connectedCount === 2) {
        expect(server.getStats().activeConnections).toBeGreaterThanOrEqual(2);
        client1.end();
        client2.end();
        done();
      }
    };

    client1.on('connect', onConnect);
    client2.on('connect', onConnect);
  });

  test('should handle client disconnect', (done) => {
    const client = net.connect({ port: testPort }, () => {
      const initialConnections = server.getStats().activeConnections;
      client.end();
      
      setTimeout(() => {
        const finalConnections = server.getStats().activeConnections;
        expect(finalConnections).toBeLessThanOrEqual(initialConnections);
        done();
      }, 500);
    });
  });
});