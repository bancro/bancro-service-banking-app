// Native acceptance against the runner-owned local MySQL/backend, using synthetic activity only.
const fs = require('node:fs');
const path = require('node:path');
const assert = require('node:assert/strict');
const { spawnSync } = require('node:child_process');
const runtime = path.resolve(process.argv[2]);
const origin = 'http://127.0.0.1:18089/fineract-provider/api/v1';
const password = fs.readFileSync(path.join(runtime, 'credentials/admin'), 'utf8').trim();
const databasePassword = fs.readFileSync(path.join(runtime, 'credentials/database'), 'utf8').trim();
const headers = { 'Fineract-Platform-TenantId': 'bancro-local',
  Authorization: 'Basic ' + Buffer.from('bancro:' + password).toString('base64') };
const checks = [];
function check(name, condition) { assert.ok(condition, name); checks.push(name); console.log('PASS: ' + name); }
async function get(route) {
  const response = await fetch(origin + route, { headers, signal: AbortSignal.timeout(30000) });
  const bytes = Buffer.from(await response.arrayBuffer());
  let body; try { body = JSON.parse(bytes); } catch (_) { /* PDF and CSV remain bytes. */ }
  return { status: response.status, body, bytes };
}
(async () => {
  if (fs.existsSync(path.join(runtime, 'capture-product-templates.request'))) {
    fs.unlinkSync(path.join(runtime, 'capture-product-templates.request'));
    const templates = {};
    for (const [name, endpoint] of Object.entries({
      loanProductsTemplate: '/loanproducts/template', savingProductsTemplate: '/savingsproducts/template',
      fixedDepositProductsTemplate: '/fixeddepositproducts/template', recurringDepositProductsTemplate: '/recurringdepositproducts/template',
      shareProductsTemplate: '/products/share/template', configurations: '/configurations'
    })) {
      const response = await get(endpoint);
      check('Read native isolated fixture: ' + name, response.status === 200);
      templates[name] = response.body;
    }
    fs.writeFileSync(path.join(runtime, 'product-template-fixtures.json'), JSON.stringify(templates, null, 2));
    return;
  }
  const action = 'PAGE_QA_' + Date.now();
  const values = Array.from({ length: 61 }, (_, index) => {
    const id = action + '-' + String(index).padStart(3, '0');
    return `('${id}','${id}','VALIDATION','${action}','SUCCESS','Synthetic page acceptance',1,'bancro',1,'2026-12-04 10:00:00')`;
  });
  const sql = 'INSERT INTO bancro_activity_trail(id,activity_reference,category,action,status,summary,user_id,username,office_id,created_at) VALUES ' + values.join(',');
  const seed = spawnSync('C:/Program Files/MySQL/MySQL Server 8.0/bin/mysql.exe', [
    '--no-defaults', '--host=127.0.0.1', '--port=13316', '--protocol=TCP', '--user=root',
    '--database=bancro_local', '--execute=' + sql
  ], { env: { ...process.env, MYSQL_PWD: databasePassword }, encoding: 'utf8', windowsHide: true });
  if (seed.status !== 0) {
    throw new Error('Synthetic fixture insert failed: ' + String(seed.error?.message || seed.stderr)
      .replaceAll(password, '[redacted]').replaceAll(databasePassword, '[redacted]').slice(0, 300));
  }
  check('Seed 61 synthetic records in the owned local schema', seed.status === 0);
  const ids = new Set();
  for (const [offset, expected] of [[0, 25], [25, 25], [50, 11], [75, 0]]) {
    const response = await get(`/bancro/activity?paged=true&action=${action}&offset=${offset}&limit=25`);
    check(`Native page at offset ${offset} returns HTTP 200`, response.status === 200);
    check(`Native filtered total at offset ${offset} remains 61`, response.body.totalFilteredRecords === 61);
    check(`Native page at offset ${offset} contains ${expected} records`, response.body.pageItems.length === expected);
    if (offset === 0) {
      fs.writeFileSync(path.join(runtime, 'activity-timestamp-shape.json'), JSON.stringify(response.body.pageItems[0].created_at));
    }
    check(`Native page at offset ${offset} does not overlap previous pages`, response.body.pageItems.every(row => !ids.has(row.id)));
    response.body.pageItems.forEach(row => ids.add(row.id));
  }
  check('All 61 native identities are reachable', ids.size === 61);
  const mine = await get(`/bancro/activity?paged=true&action=${action}&mine=true&userId=999&username=other&offset=50&limit=25`);
  check('Mine overrides conflicting actor filters in native count and rows', mine.status === 200 && mine.body.totalFilteredRecords === 61 && mine.body.pageItems.length === 11);
  const legacy = await get(`/bancro/activity?action=${action}&limit=2`);
  check('Legacy callers retain their capped array response', legacy.status === 200 && Array.isArray(legacy.body) && legacy.body.length === 2);
  for (const bounds of ['offset=-1&limit=25', 'offset=0&limit=0', 'offset=0&limit=501']) {
    const response = await get('/bancro/activity?paged=true&' + bounds);
    check('Native invalid page bounds return HTTP 400: ' + bounds, response.status === 400);
  }
  const pdf = await get('/runreports/Client%20Listing?R_selectoffice=1&exportPDF=true');
  check('Native local Client Listing PDF is valid', pdf.status === 200 && pdf.bytes.subarray(0, 5).toString() === '%PDF-');
  fs.writeFileSync(path.join(runtime, 'activity-pagination-checks.json'), JSON.stringify({ checks, totalRecords: ids.size }, null, 2));
  console.log('Native activity pagination acceptance passed: ' + checks.length);
})().catch(error => { console.error(String(error.message).replaceAll(password, '[redacted]').replaceAll(databasePassword, '[redacted]')); process.exitCode = 1; });
