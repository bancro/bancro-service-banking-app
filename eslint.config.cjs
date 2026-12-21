const angular = require('@angular-eslint/eslint-plugin');
const parser = require('@typescript-eslint/parser');

// Preserve the Angular checks previously supplied by codelyzer.
module.exports = [{
  files: ['src/**/*.ts', 'cypress/**/*.ts', 'e2e/cypress/**/*.ts'],
  languageOptions: { parser },
  plugins: { '@angular-eslint': angular },
  rules: {
    '@angular-eslint/directive-selector': ['error', { type: 'attribute', prefix: 'mifosx', style: 'camelCase' }],
    '@angular-eslint/component-selector': ['error', { type: 'element', prefix: 'mifosx', style: 'kebab-case' }],
    '@angular-eslint/no-output-on-prefix': 'error',
    '@angular-eslint/no-inputs-metadata-property': 'error',
    '@angular-eslint/no-outputs-metadata-property': 'error',
    'no-restricted-syntax': ['error', {
      selector: "Decorator[expression.callee.name=/^(Component|Directive)$/] > CallExpression > ObjectExpression > Property[key.name='host']",
      message: 'Use HostBinding or HostListener instead of host metadata, preserving the existing project convention.'
    }],
    '@angular-eslint/no-input-rename': 'error',
    '@angular-eslint/no-output-rename': 'error',
    '@angular-eslint/use-lifecycle-interface': 'error',
    '@angular-eslint/use-pipe-transform-interface': 'error',
    '@angular-eslint/component-class-suffix': 'error',
    '@angular-eslint/directive-class-suffix': 'error',
  }
}];
