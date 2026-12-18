/* Preserve TSLint's deprecation diagnostics with TypeScript's structured JSDoc text. */
const ts = require('typescript');
const { Rule } = require('tslint/lib/rules/deprecationRule');
const originalMessage = Rule.FAILURE_STRING;
Rule.FAILURE_STRING = (name, message) => originalMessage(name,
  Array.isArray(message) ? ts.displayPartsToString(message) : String(message ?? ''));
require('tslint/lib/tslintCli');
