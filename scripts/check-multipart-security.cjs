const assert = require('node:assert/strict');
const http = require('node:http');
const path = require('node:path');
const request = require('request');
const FormData = require(require.resolve('form-data', { paths: [path.dirname(require.resolve('request'))] }));

async function main() {
  const form = new FormData();
  form.append('field"\r\nX-Injected: yes', Buffer.from('synthetic document'), {
    filename: 'signature"\r\nX-Filename: yes.png', contentType: 'image/png'
  });
  const body = form.getBuffer().toString();
  assert(!body.includes('\r\nX-Injected:'));
  assert(!body.includes('\r\nX-Filename:'));
  assert(body.includes('%22%0D%0A'));
  assert.notEqual(form.getBoundary(), new FormData().getBoundary());
  const server = http.createServer((req, res) => {
    const chunks = [];
    req.on('data', chunk => chunks.push(chunk));
    req.on('end', () => {
      const received = Buffer.concat(chunks).toString();
      const valid = received.includes('synthetic document') && received.includes('signature.png')
        && /^multipart\/form-data; boundary=/.test(req.headers['content-type']);
      res.writeHead(valid ? 200 : 400);
      res.end(valid ? 'accepted' : 'invalid multipart');
    });
  });
  await new Promise(resolve => server.listen(0, '127.0.0.1', resolve));
  try {
    await new Promise((resolve, reject) => request.post({
      url: `http://127.0.0.1:${server.address().port}/upload`,
      formData: { file: { value: Buffer.from('synthetic document'), options: { filename: 'signature.png', contentType: 'image/png' } } }
    }, (error, response, responseBody) => {
      if (error) return reject(error);
      try { assert.equal(response.statusCode, 200); assert.equal(responseBody, 'accepted'); resolve(); }
      catch (failure) { reject(failure); }
    }));
  } finally { await new Promise(resolve => server.close(resolve)); }
  console.log('PASS: header injection escaped, distinct boundaries, request multipart upload accepted locally');
}
main().catch(error => { console.error(error); process.exitCode = 1; });
