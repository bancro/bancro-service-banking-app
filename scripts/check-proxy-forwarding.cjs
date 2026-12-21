const assert = require('node:assert/strict');
const http = require('node:http');
const { createProxyMiddleware } = require('http-proxy-middleware');
(async () => {
 const upstream = http.createServer((req,res) => {res.setHeader('Content-Type','application/json');res.end(JSON.stringify({path:req.url,method:req.method}));});
 await new Promise(resolve=>upstream.listen(0,'127.0.0.1',resolve));
 const middleware=createProxyMiddleware({target:`http://127.0.0.1:${upstream.address().port}`,changeOrigin:true});
 const proxy=http.createServer((req,res)=>middleware(req,res,()=>{res.statusCode=404;res.end();}));
 await new Promise(resolve=>proxy.listen(0,'127.0.0.1',resolve));
 try {
  const response=await fetch(`http://127.0.0.1:${proxy.address().port}/synthetic/accounts?limit=5`);
  assert.equal(response.status,200);assert.deepEqual(await response.json(),{path:'/synthetic/accounts?limit=5',method:'GET'});
  console.log('PASS patched proxy normal local path/query forwarding');
 } finally {await Promise.all([new Promise(r=>proxy.close(r)),new Promise(r=>upstream.close(r))]);}
})().catch(error=>{console.error(error.message);process.exitCode=1;});
