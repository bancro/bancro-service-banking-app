import fs from 'node:fs';
import path from 'node:path';
import assert from 'node:assert/strict';
import { parseTemplate } from '@angular/compiler';
import htmlhint from 'htmlhint';
const { HTMLHint } = htmlhint;
const rules = JSON.parse(fs.readFileSync('.htmlhintrc', 'utf8'));
function markupForLint(source, filename) {
  const parsed = parseTemplate(source, filename);
  const chars = source.split('');
  const visited = new Set();
  function walk(node) {
    if (!node || typeof node !== 'object' || visited.has(node)) return;
    visited.add(node);
    if (['IfBlockBranch', 'ForLoopBlock', 'SwitchBlock', 'SwitchBlockCase'].includes(node.constructor?.name)) {
      const span = node.expression?.sourceSpan;
      if (span) for (let i = span.start; i < span.end; i++) {
        // Angular, not HTML, owns these comparison operators. Preserve offsets/newlines.
        if (chars[i] === '<' || chars[i] === '>') chars[i] = ' ';
      }
    }
    for (const key of ['nodes', 'children', 'branches', 'cases', 'empty', 'placeholder', 'loading', 'error']) {
      const value = node[key];
      if (Array.isArray(value)) value.forEach(walk); else walk(value);
    }
  }
  parsed.nodes.forEach(walk);
  return chars.join('');
}
if (process.argv.includes('--self-test')) {
  const sample = '@if (count > 1) { <p>ok</p> }';
  assert.equal(HTMLHint.verify(markupForLint(sample, 'test.html'), { 'spec-char-escape': true }).length, 0);
  assert.ok(HTMLHint.verify(markupForLint(sample + '<p>bad > text</p>', 'test.html'), { 'spec-char-escape': true }).length > 0);
  assert.ok(HTMLHint.verify(markupForLint('@if (value < 2) { <div></span> }', 'test.html'), { 'tag-pair': true }).length > 0);
  console.log('PASS: Angular operators accepted; real markup errors still rejected');
} else {
  function files(dir) {
    return fs.readdirSync(dir, { withFileTypes: true }).flatMap(entry => {
      const name = path.join(dir, entry.name);
      return entry.isDirectory() ? files(name) : name.endsWith('.html') ? [name] : [];
    });
  }
  let errors = 0;
  const inputs = files('src');
  for (const file of inputs) {
    const source = fs.readFileSync(file, 'utf8');
    const messages = HTMLHint.verify(markupForLint(source, file), rules);
    for (const message of messages) {
      console.error(`${file}:${message.line}:${message.col} ${message.rule.id}: ${message.message}`);
      errors++;
    }
  }
  console.log(`Checked ${inputs.length} HTML files; ${errors} errors`);
  process.exitCode = errors ? 1 : 0;
}
