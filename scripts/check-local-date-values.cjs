const assert = require('node:assert/strict');
const fs = require('node:fs');
const ts = require('typescript');
const { spawnSync } = require('node:child_process');
if (!process.env.BANCRO_DATE_TEST_CHILD) {
  for (const zone of ['Africa/Lagos', 'America/New_York', 'Pacific/Auckland']) {
    const child = spawnSync(process.execPath, [__filename], { env: { ...process.env, TZ: zone, BANCRO_DATE_TEST_CHILD: '1' }, encoding: 'utf8' });
    process.stdout.write(child.stdout);
    process.stderr.write(child.stderr);
    assert.equal(child.status, 0, `Date checks failed in ${zone}`);
  }
} else {
  const source = fs.readFileSync('src/app/shared/native-date/local-date-value.ts', 'utf8');
  const compiled = ts.transpileModule(source, { compilerOptions: { module: ts.ModuleKind.CommonJS } }).outputText;
  const target = { exports: {} };
  new Function('exports', 'module', compiled)(target.exports, target);
  const { localDateText, parseLocalDateText } = target.exports;
  for (const text of ['2026-12-04', '2024-02-29', '0099-01-02']) {
    assert.equal(localDateText(parseLocalDateText(text)), text);
  }
  assert.equal(parseLocalDateText('2026-02-29'), null);
  assert.equal(parseLocalDateText('2026-13-04'), null);
  assert.equal(parseLocalDateText(''), null);
  assert.equal(parseLocalDateText('2026-12-04T24:30', true), null);
  assert.equal(localDateText(parseLocalDateText('2026-12-04T18:37', true), true), '2026-12-04T18:37:00');
  assert.equal(localDateText(parseLocalDateText('2026-12-04T18:37:29', true), true), '2026-12-04T18:37:29');
  if (process.env.TZ === 'America/New_York') {
    assert.equal(parseLocalDateText('2026-03-08T02:30', true), null);
  }
  console.log(`PASS local calendar/date-time round trips and invalid values: ${process.env.TZ}`);
}
