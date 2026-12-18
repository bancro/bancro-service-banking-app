const assert = require('node:assert/strict');
const { execFileSync } = require('node:child_process');
const fs = require('node:fs');
const vm = require('node:vm');
const ts = require('typescript');
const compile = (text, runtime) => {
  const code = ts.transpileModule(text, { compilerOptions: { module: ts.ModuleKind.CommonJS } }).outputText;
  const sandbox = { exports: {}, window: { env: runtime }, require: () => ({ default: { mifos_x: { version: 'test', hash: 'test' }, allow_switching_backend_instance: true } }) };
  vm.runInNewContext(code, sandbox);
  return JSON.parse(JSON.stringify(sandbox.exports.environment));
};
let checks = 0;
for (const file of ['environment.ts', 'environment.prod.ts']) {
  const path = `src/environments/${file}`;
  const old = execFileSync('git', ['show', `origin/CowryAssets:${path}`], { encoding: 'utf8' });
  const current = fs.readFileSync(path, 'utf8');
  for (const runtime of [{}, { baseApiUrl: 'https://existing.example', fineractApiUrl: 'https://other.example', fineractApiUrls: 'https://existing.example', fineractPlatformTenantId: 'existing-tenant', fineractPlatformTenantIds: 'existing-tenant', apiProvider: '/existing/api', apiVersion: '/v7', defaultLanguage: 'fr-FR', supportedLanguages: 'fr-FR', defaultCharDelimiter: ';' }]) {
    assert.deepEqual(compile(current, runtime), compile(old, runtime));
    checks++;
  }
  const runtime = { fineractApiUrl: 'https://runtime.example' };
  const updated = compile(current, runtime);
  assert.equal(updated.baseApiUrl, runtime.fineractApiUrl);
  assert.equal(updated.serverUrl, `${runtime.fineractApiUrl}/fineract-provider/api/v1`);
  checks++;
}
console.log(`${checks} environment preservation checks passed; no network requests made.`);
