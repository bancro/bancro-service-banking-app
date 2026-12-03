'use strict';

// Same-origin local API calls; no production server or corporate proxy is used.
module.exports = [{
  context: ['/fineract-provider'],
  target: 'http://127.0.0.1:18089',
  changeOrigin: false,
  ws: false,
  logLevel: 'warn'
}];
