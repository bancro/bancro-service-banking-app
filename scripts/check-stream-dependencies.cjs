const assert = require('node:assert/strict');
const fs = require('node:fs');
const fsp = require('node:fs/promises');
const os = require('node:os');
const path = require('node:path');
const { pipeline } = require('node:stream/promises');
const tar = require('tar-fs');
const WebSocket = require('ws');

async function main() {
  const root = await fsp.mkdtemp(path.join(os.tmpdir(), 'bancro-stream-check-'));
  let server;
  let client;
  try {
    await fsp.mkdir(path.join(root, 'input'));
    await fsp.mkdir(path.join(root, 'output'));
    await fsp.writeFile(path.join(root, 'input', 'synthetic.txt'), 'synthetic tar-fs content');
    await pipeline(tar.pack(path.join(root, 'input')), fs.createWriteStream(path.join(root, 'archive.tar')));
    await pipeline(fs.createReadStream(path.join(root, 'archive.tar')), tar.extract(path.join(root, 'output')));
    assert.equal(await fsp.readFile(path.join(root, 'output', 'synthetic.txt'), 'utf8'), 'synthetic tar-fs content');
    server = new WebSocket.Server({ host: '127.0.0.1', port: 0 });
    await new Promise((resolve, reject) => { server.once('listening', resolve); server.once('error', reject); });
    server.on('connection', socket => socket.on('message', data => socket.send(data)));
    client = new WebSocket(`ws://127.0.0.1:${server.address().port}`);
    await new Promise((resolve, reject) => {
      const timeout = setTimeout(() => reject(new Error('WebSocket echo timed out')), 5000);
      client.once('error', error => { clearTimeout(timeout); reject(error); });
      client.once('open', () => client.send('synthetic ws echo'));
      client.once('message', data => {
        clearTimeout(timeout);
        try { assert.equal(data.toString(), 'synthetic ws echo'); resolve(); } catch (error) { reject(error); }
      });
    });
    console.log('PASS: tar-fs streaming archive round-trip and ws handshake/echo.');
  } finally {
    if (client) client.terminate();
    if (server) {
      server.clients.forEach(socket => socket.terminate());
      await new Promise(resolve => server.close(resolve));
    }
    await fsp.rm(root, { recursive: true, force: true });
  }
}

main().catch(error => { console.error(error); process.exitCode = 1; });
