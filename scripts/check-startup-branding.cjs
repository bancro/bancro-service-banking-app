const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

// Check both source and shipped assets: an Angular translation cannot resolve the initial document title.
const root = process.argv[2] || 'src';
const html = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
assert.match(html, /<title>Bancro \| Core Banking<\/title>/);
assert.match(html, /class="bancro-startup"/);
assert.match(html, /href="assets\/bancro-startup\.css"/);
assert.match(html, /src="assets\/images\/brand\/bancro-wordmark\.svg"/);
assert.doesNotMatch(html, /custom-loader|\{\{\s*'APP_NAME'/);
const css = fs.readFileSync(path.join(root, 'assets/bancro-startup.css'), 'utf8');
assert.match(css, /prefers-reduced-motion/);
assert.match(css, /bancro-startup-progress/);
assert.ok(fs.statSync(path.join(root, 'assets/images/brand/bancro-wordmark.svg')).size > 0);
console.log(`PASS: Bancro startup title, loader, logo and reduced-motion styling (${root})`);
