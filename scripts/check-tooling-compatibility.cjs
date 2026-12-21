const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const {spawnSync} = require('node:child_process');
const root = fs.mkdtempSync(path.join(os.tmpdir(), 'bancro-tooling-'));
try {
  const cache = require('flat-cache').load('synthetic', root);
  cache.setKey('ordinary-file', {size: 12}); cache.save();
  assert.equal(require('flat-cache').load('synthetic', root).getKey('ordinary-file').size, 12);
  require('flat-cache').clearAll(root);
  console.log('PASS: lint cache persists and clears through maintained cleanup API');
  fs.mkdirSync(root, {recursive:true});
  fs.writeFileSync(path.join(root, 'synthetic.html'), "<p>{{ 'BANCRO_SYNTHETIC_LABEL' | translate }}</p>");
  const output = path.join(root, 'translations.json');
  const result = spawnSync(process.execPath, [require.resolve('@biesbjerg/ngx-translate-extract/bin/cli.js'), '--input', root, '--output', output, '--format=json', '--clean'], {encoding:'utf8', windowsHide:true});
  assert.equal(result.status, 0, result.stderr);
  assert.ok(Object.hasOwn(JSON.parse(fs.readFileSync(output,'utf8')), 'BANCRO_SYNTHETIC_LABEL'));
  console.log('PASS: translation extraction finds the ordinary synthetic template');
} finally {
  for (const name of ['synthetic.html','translations.json']) {const p=path.join(root,name);if(fs.existsSync(p))fs.unlinkSync(p);}
  if(fs.existsSync(root))fs.rmdirSync(root);
}
