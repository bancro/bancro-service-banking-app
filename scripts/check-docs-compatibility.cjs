// Normal local documentation rendering check; uses synthetic content only.
const assert = require('node:assert/strict');
const fs = require('node:fs/promises');
const os = require('node:os');
const path = require('node:path');
const net = require('node:net');
const { spawn } = require('node:child_process');

(async () => {
  const dir = await fs.mkdtemp(path.join(os.tmpdir(), 'bancro-docs-'));
  const file = path.join(dir, 'index.md');
  await fs.writeFile(file, '# Bancro synthetic guide\n\n```mermaid\ngraph TD; A[Application] --> B[Review];\n```\n');
  const probe = net.createServer();
  await new Promise(resolve => probe.listen(0, '127.0.0.1', resolve));
  const port = probe.address().port;
  await new Promise(resolve => probe.close(resolve));
  const child = spawn(process.execPath, [require.resolve('hads/hads.js'), dir,
    '--host', '127.0.0.1', '--port', String(port), '--readonly'], { stdio: ['ignore', 'pipe', 'pipe'] });
  let output = '';
  child.stdout.on('data', chunk => output += chunk);
  child.stderr.on('data', chunk => output += chunk);
  let browser;
  try {
    const url = `http://127.0.0.1:${port}/index`;
    let ready = false;
    for (let i = 0; i < 80; i++) {
      if (child.exitCode !== null) throw new Error(`Documentation server stopped: ${output}`);
      try { if ((await fetch(url)).ok) { ready = true; break; } } catch {}
      await new Promise(resolve => setTimeout(resolve, 250));
    }
    assert.ok(ready, `Documentation server did not start: ${output}`);
    const puppeteer = (await import('puppeteer')).default;
    browser = await puppeteer.launch({ headless: true, executablePath: process.env.CHROME_BIN || undefined });
    const page = await browser.newPage();
    page.on('pageerror', error => console.error('Documentation browser error:', error.message));
    page.on('response', response => { if (response.status() >= 400) console.error('Documentation asset error:', response.status(), response.url()); });
    await page.goto(url, { waitUntil: 'networkidle0' });
    await page.waitForSelector('.mermaid svg', { timeout: 15000 });
    assert.match(await page.$eval('h1', node => node.textContent), /Bancro synthetic guide/);
    assert.match(await page.$eval('.mermaid svg', node => node.textContent), /Application/);
    console.log('PASS: documentation page and Mermaid diagram render with patched dependencies');
  } finally {
    if (browser) await browser.close();
    if (child.exitCode === null) {
      const exited = new Promise(resolve => child.once('exit', resolve));
      child.kill();
      await exited;
    }
    await fs.unlink(file);
    await fs.rmdir(dir);
  }
})().catch(error => { console.error(error.message); process.exitCode = 1; });
