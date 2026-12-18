const fs = require('node:fs');
const path = require('node:path');
const http = require('node:http');
const assert = require('node:assert/strict');

const runtime = path.resolve(process.argv[2] || 'C:/workspace/bancro-test-runtime/local-stack');
const mode = process.argv[3] || 'probe';
const origin = 'http://127.0.0.1:14200';
const prefix = '/fineract-provider/api/v1';
const password = fs.readFileSync(path.join(runtime, 'credentials/admin'), 'utf8').trim();
const headers = {'Fineract-Platform-TenantId': 'bancro-local',
  Authorization: `Basic ${Buffer.from(`bancro:${password}`).toString('base64')}`};

function request(url, body) {
  return new Promise((resolve, reject) => {
    const data = body === undefined ? undefined : JSON.stringify(body);
    const req = http.request(url, {method: data ? 'POST' : 'GET', headers: {
      ...headers, ...(data ? {'Content-Type': 'application/json', 'Content-Length': Buffer.byteLength(data)} : {})
    }, timeout: 20000}, res => {
      const chunks = [];
      res.on('data', chunk => chunks.push(chunk));
      res.on('end', () => resolve({status: res.statusCode, headers: res.headers, body: Buffer.concat(chunks)}));
    });
    req.on('error', reject); req.on('timeout', () => req.destroy(new Error('Local HTTP request timed out')));
    req.end(data);
  });
}

async function main() {
  const result = {mode, frontend: origin, checks: [], failures: []};
  const record = (name, passed, detail) => {
    (passed ? result.checks : result.failures).push({name, detail});
    console.log(`${passed ? 'PASS' : 'FAIL'}: ${name}${detail ? ' — ' + detail : ''}`);
  };
  try {
    const front = await request(origin + '/');
    record('Angular page served', front.status === 200 && front.body.toString().includes('mifosx-web-app'), `HTTP ${front.status}`);
    const login = await request(origin + prefix + '/authentication', {username: 'bancro', password});
    let credentials;
    try { credentials = JSON.parse(login.body.toString()); } catch (_) { credentials = {}; }
    record('Authentication through frontend API proxy', login.status === 200 && credentials.username === 'bancro',
      `HTTP ${login.status}; user=${credentials.username || 'none'}; message=${credentials.defaultUserMessage || ''}`);
    if (login.status !== 200) return result;
    const reports = await request(origin + prefix + '/reports');
    let catalog;
    try { catalog = JSON.parse(reports.body.toString()); } catch (_) { catalog = []; }
    record('Report catalog through API proxy', reports.status === 200 && Array.isArray(catalog), `HTTP ${reports.status}`);
    if (Array.isArray(catalog)) {
      const migrated = catalog.filter(report => report.reportType === 'Bancro' && report.useReport !== false);
      record('Migrated reports registered', migrated.length >= 48, `${migrated.length} Bancro reports including Activity Trail`);
    }
    const status = await request(origin + prefix + '/audits/searchtemplate');
    let template;
    try { template = JSON.parse(status.body.toString()); } catch (_) { template = {}; }
    record('Audit status options exposed by API', status.status === 200 && template.statuses?.length >= 5, `HTTP ${status.status}`);
    const activity = await request(origin + prefix + '/bancro/activity?limit=10');
    record('Activity endpoint through API proxy', activity.status === 200, `HTTP ${activity.status}`);
    if (mode === 'browser') {
      const puppeteer = require('puppeteer');
      const browser = await puppeteer.launch({
        executablePath: 'C:/Program Files/Google/Chrome/Application/chrome.exe',
        headless: false, pipe: true, dumpio: true,
        userDataDir: path.join(runtime, 'browser-test-profile'),
        args: ['--headless=new', '--no-first-run', '--no-default-browser-check']
      });
      try {
        const page = await browser.newPage();
        await page.setViewport({width: 1440, height: 1000});
        await page.goto(origin, {waitUntil: 'domcontentloaded', timeout: 60000});
        await page.waitForSelector('input[formcontrolname="username"]', {timeout: 45000});
        await page.screenshot({path: path.join(runtime, 'bancro-local-login.png'), fullPage: true});
        await page.type('input[formcontrolname="username"]', 'bancro');
        await page.type('input[formcontrolname="password"]', password);
        const loginResponse = page.waitForResponse(response => response.url().includes('/authentication') && response.request().method() === 'POST', {timeout: 30000});
        await page.click('#login-form button.login-button');
        const response = await loginResponse;
        record('Browser login request', response.status() === 200, `HTTP ${response.status()}`);
        await page.waitForFunction(() => !document.querySelector('input[formcontrolname="password"]'), {timeout: 30000});
        record('Browser reached authenticated page', !page.url().includes('/login'), new URL(page.url()).pathname);
        await page.screenshot({path: path.join(runtime, 'bancro-local-home.png'), fullPage: true});
      } finally {
        await browser.close();
      }
    }
  } catch (error) {
    record('Local stack probe', false, String(error.message).replaceAll(password, '[redacted]'));
  } finally {
    fs.writeFileSync(path.join(runtime, 'probes.json'), JSON.stringify(result, null, 2) + '\n');
  }
  return result;
}

main().then(result => { if (result.failures.length) process.exitCode = 1; })
  .catch(error => { console.error(String(error.message).replaceAll(password, '[redacted]')); process.exitCode = 1; });
