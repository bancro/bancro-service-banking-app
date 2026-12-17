const assert = require('node:assert/strict');
const fs = require('node:fs/promises');
const os = require('node:os');
const path = require('node:path');
const http = require('node:http');
const tar = require(require.resolve('tar', { paths: [path.dirname(require.resolve('pacote'))] }));
const WebSocket = require('faye-websocket');
const Piscina = require('piscina');
const lodash = require('lodash');
const AdmZip = require('adm-zip');

async function main() {
  const root = await fs.mkdtemp(path.join(os.tmpdir(), 'bancro-dependency-check-'));
  const server = http.createServer();
  let pool;
  let client;
  const peers = [];
  try {
    const archive = new AdmZip();
    archive.addFile('synthetic.txt', Buffer.from('synthetic ZIP content'));
    assert.equal(new AdmZip(archive.toBuffer()).readAsText('synthetic.txt'), 'synthetic ZIP content');
    const original = { nested: { value: 42 } };
    const clone = lodash.cloneDeep(original);
    clone.nested.value = 1;
    assert.equal(original.nested.value, 42);
    const visited = [];
    lodash.each({ a: 1, b: 2 }, (value, key) => visited.push([key, value]));
    assert.equal(visited.length, 2);
    lodash.set({}, '__proto__.bancroSecurityProbe', true);
    assert.equal({}.bancroSecurityProbe, undefined);
    await fs.mkdir(path.join(root, 'extracted'));
    await fs.writeFile(path.join(root, 'sample.txt'), 'synthetic archive content');
    await tar.c({ cwd: root, file: path.join(root, 'sample.tgz'), gzip: true }, ['sample.txt']);
    await tar.x({ cwd: path.join(root, 'extracted'), file: path.join(root, 'sample.tgz') });
    assert.equal(await fs.readFile(path.join(root, 'extracted/sample.txt'), 'utf8'), 'synthetic archive content');
    await fs.writeFile(path.join(root, 'worker.cjs'), 'module.exports = value => value * 2;');
    pool = new Piscina({ filename: path.join(root, 'worker.cjs'), maxThreads: 1 });
    assert.equal(await pool.run(21), 42);
    server.on('upgrade', (request, socket, head) => {
      const peer = new WebSocket(request, socket, head);
      peers.push(peer);
      peer.on('message', event => peer.send(event.data));
    });
    await new Promise(resolve => server.listen(0, '127.0.0.1', resolve));
    await new Promise((resolve, reject) => {
      const timer = setTimeout(() => reject(new Error('WebSocket echo timed out')), 10000);
      client = new WebSocket.Client(`ws://127.0.0.1:${server.address().port}`);
      client.on('open', () => client.send('synthetic echo'));
      client.on('error', error => { clearTimeout(timer); reject(error); });
      client.on('message', event => {
        clearTimeout(timer);
        try { assert.equal(event.data, 'synthetic echo'); resolve(); } catch (error) { reject(error); }
      });
    });
    console.log('PASS: ZIP/tar round-trips, lodash clone/iteration/prototype guard, Piscina worker, faye WebSocket echo.');
  } finally {
    if (client) client.close();
    peers.forEach(peer => peer.close());
    if (server.listening) await new Promise(resolve => server.close(resolve));
    if (pool) await pool.destroy();
    // Only the unique directory created by this test is removed.
    await fs.rm(root, { recursive: true, force: true });
  }
}
main().catch(error => { console.error(error); process.exitCode = 1; });
