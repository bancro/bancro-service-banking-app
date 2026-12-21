// Karma 6.4.4 compatibility with maintained glob/rimraf APIs.
// Fail closed if upstream code changes; never silently skip a patch.
const fs = require('node:fs');
const path = require('node:path');
const base = path.dirname(require.resolve('karma/package.json'));
if (require('karma/package.json').version !== '6.4.4') throw new Error('Review Karma compatibility patch for this version');
function patch(file, pairs) {
  const target = path.join(base, file);
  let source = fs.readFileSync(target, 'utf8').replace(/\r\n/g, '\n');
  for (const [before, after] of pairs) {
    if (source.includes(after)) continue;
    if (!source.includes(before)) throw new Error(`Karma compatibility mismatch: ${file}`);
    source = source.replace(before, after);
  }
  fs.writeFileSync(target, source);
}
patch('lib/file-list.js', [
  ["const Glob = require('glob').Glob", "const { globSync } = require('glob')"],
  ["const mg = new Glob(pathLib.normalize(pattern), { cwd: '/', follow: true, nodir: true, sync: true })",
   "const found = globSync(helper.normalizeWinPath(pathLib.normalize(pattern)), { cwd: '/', follow: true, nodir: true }).map(helper.normalizeWinPath)"],
  ['const files = mg.found', 'const files = found'],
  ['mg.statCache[path].mtime', 'fs.statSync(path).mtime'],
  ['_.isEmpty(mg.found)', '_.isEmpty(found)']
]);
patch('lib/completion.js', [
  ["const glob = require('glob')", "const { glob } = require('glob')"],
  ["glob(env.last + '*', { mark: true, nocase: true }, (err, files) => {\n    if (err) return console.error(err)",
   "glob(env.last + '*', { mark: true, nocase: true }).then((files) => {"],
  ["console.log(files.join('\\n'))\n    }\n  })", "console.log(files.join('\\n'))\n    }\n  }).catch(error => console.error(error))"]
]);
patch('lib/temp_dir.js', [
  ["const rimraf = require('rimraf')", "const { rimraf } = require('rimraf')"],
  ['rimraf(path, done)', 'rimraf(path).then(() => done(), done)']
]);
console.log('Karma maintained glob/rimraf compatibility applied');

// The extractor resolves Windows paths before globbing; modern glob needs slash separators.
const extractorBase = path.dirname(require.resolve('@biesbjerg/ngx-translate-extract/package.json'));
if (require('@biesbjerg/ngx-translate-extract/package.json').version !== '7.0.4') throw new Error('Review extractor compatibility patch for this version');
const extractorFile = path.join(extractorBase, 'dist/cli/tasks/extract.task.js');
let extractor = fs.readFileSync(extractorFile, 'utf8');
const oldGlob = 'glob.sync(pattern)';
const newGlob = "glob.sync(pattern.split(path.sep).join('/'))";
if (!extractor.includes(newGlob)) {
  if (!extractor.includes(oldGlob)) throw new Error('Extractor glob compatibility mismatch');
  fs.writeFileSync(extractorFile, extractor.replace(oldGlob, newGlob));
}
console.log('Translation extractor maintained glob compatibility applied');
