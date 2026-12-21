// Normal local sign-in/MFA regression replacing the retired Protractor login suite.
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const crypto = require('node:crypto');
const puppeteer = require('puppeteer');
function authenticatorCode(secret) {
  const alphabet = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ234567';
  const bits = [...secret.trim().toUpperCase()].map(c => alphabet.indexOf(c).toString(2).padStart(5, '0')).join('');
  const key = Buffer.from(bits.match(/.{8}/g).map(byte => parseInt(byte, 2)));
  const counter = Buffer.alloc(8); counter.writeBigUInt64BE(BigInt(Math.floor(Date.now() / 30000)));
  const digest = crypto.createHmac('sha1', key).update(counter).digest();
  return String((digest.readUInt32BE(digest[19] & 15) & 0x7fffffff) % 1000000).padStart(6, '0');
}
(async () => {
  const origin = new URL(process.env.TEST_BASE_URL || 'http://127.0.0.1:14349');
  assert.ok(['127.0.0.1', 'localhost'].includes(origin.hostname), 'Only the local synthetic environment is allowed');
  const runtime = path.resolve(process.env.BANCRO_TEST_RUNTIME || '../framework-runtime');
  const password = fs.readFileSync(path.join(runtime, 'credentials/admin'), 'utf8').trim();
  const secret = fs.readFileSync(path.join(runtime, 'credentials/test-authenticator'), 'utf8').trim();
  const browser = await puppeteer.launch({headless: true, executablePath: process.env.CHROME_BIN || undefined});
  try {
    const page = await browser.newPage();
    await page.setViewport({width: 1440, height: 1000});
    const login = () => page.goto(origin.origin + '/#/login', {waitUntil: 'networkidle0'});
    await login();
    await page.waitForSelector('#login-username');
    assert.match(page.url(), /login/);
    console.log('PASS: login page and credential fields render');
    await page.type('#login-username', 'synthetic-nonexistent-login');
    await page.type('#login-password', 'synthetic-invalid-password');
    let reply = page.waitForResponse(r => r.url().includes('/authentication') && r.request().method() === 'POST');
    await page.click('#login-form button[type=submit]');
    const invalidReply = await reply; const invalidStatus = invalidReply.status(); console.log('Invalid login HTTP:', invalidStatus, new URL(invalidReply.url()).pathname); assert.ok([401, 403, 404].includes(invalidStatus), 'Invalid credentials must be rejected');
    await page.waitForFunction(() => !!document.querySelector('[role=alert], .mat-mdc-snack-bar-container, .alert'));
    assert.match(page.url(), /login/);
    console.log('PASS: invalid credentials are rejected and a visible error is shown');
    await page.reload({waitUntil: 'networkidle0'});
    await page.waitForSelector('#login-username');
    await page.type('#login-username', process.env.TEST_USERNAME || 'bancro');
    await page.type('#login-password', password);
    reply = page.waitForResponse(r => r.url().includes('/authentication') && r.request().method() === 'POST');
    await page.click('#login-form button[type=submit]');
    assert.equal((await reply).status(), 200);
    await page.waitForSelector('#mfa-code', {timeout: 30000});
    console.log('PASS: valid password requires enrolled MFA before application access');
    // Use the next time window so an earlier local test cannot have consumed this code.
    await new Promise(resolve => setTimeout(resolve, 31000 - Date.now() % 30000));
    await page.type('#mfa-code', authenticatorCode(secret));
    reply = page.waitForResponse(r => r.url().includes('/twofactor/validate') && r.request().method() === 'POST');
    await page.click('.mfa-code-form button[type=submit]');
    assert.equal((await reply).status(), 200);
    await page.waitForFunction(() => !location.hash.includes('/login'), {timeout: 30000});
    await page.waitForSelector('.sidenav, mat-sidenav, .sidebar, .shell-sidebar, .bc-sidebar', {timeout: 30000});
    console.log('PASS: enrolled MFA completes sign-in and displays the application shell');
  } finally { await browser.close(); }
})().catch(error => { console.error('FAIL: local login regression:', error.name, error.message.replace(/http[^ ]+/g, '[local URL]'));  process.exitCode = 1; });
