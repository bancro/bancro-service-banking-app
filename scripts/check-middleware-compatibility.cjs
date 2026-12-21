// Normal build/serve compatibility test; binds only to loopback and closes itself.
const assert = require('node:assert/strict');
const fs = require('node:fs/promises');
const path = require('node:path');
const os = require('node:os');
const express = require('express');
const webpack = require('webpack');
const devMiddleware = require('webpack-dev-middleware');
(async () => {
  const dir = await fs.mkdtemp(path.join(os.tmpdir(), 'bancro-middleware-'));
  const entry = path.join(dir, 'entry.js');
  await fs.writeFile(entry, 'console.log("BANCRO_SYNTHETIC_BUILD");');
  const compiler = webpack({ mode: 'development', entry, output: { path: dir, filename: 'bundle.js' } });
  const middleware = devMiddleware(compiler, { publicPath: '/', stats: 'errors-only' });
  const app = express(); app.use(middleware);
  const server = app.listen(0, '127.0.0.1');
  try {
    await new Promise((resolve, reject) => middleware.waitUntilValid(stats =>
      stats.hasErrors() ? reject(new Error(stats.toString('errors-only'))) : resolve()));
    const response = await fetch(`http://127.0.0.1:${server.address().port}/bundle.js`);
    assert.equal(response.status, 200);
    assert.ok((await response.text()).includes('BANCRO_SYNTHETIC_BUILD'));
    console.log('PASS: webpack compiles and patched middleware serves the normal bundle on loopback');
  } finally {
    await new Promise(resolve => server.close(resolve));
    await new Promise(resolve => middleware.close(resolve));
    await new Promise(resolve => compiler.close(resolve));
    await fs.unlink(entry); await fs.rmdir(dir);
  }
})().catch(error => { console.error(error.message); process.exitCode = 1; });
