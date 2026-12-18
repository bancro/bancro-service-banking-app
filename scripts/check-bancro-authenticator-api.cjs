const fs=require('node:fs'),path=require('node:path'),http=require('node:http'),crypto=require('node:crypto'),assert=require('node:assert/strict');
const runtime=path.resolve(process.argv[2]||'C:/workspace/bancro-test-runtime/local-stack');
const origin='http://127.0.0.1:14200/fineract-provider/api/v1',tenant='bancro-local';
const admin=fs.readFileSync(path.join(runtime,'credentials/admin'),'utf8').trim();
const basic=(username,password)=>'Basic '+Buffer.from(username+':'+password).toString('base64');
const adminAuth=basic('bancro',admin),checks=[];
function request(url,method,body,authorization,token){
 return new Promise((resolve,reject)=>{
  const data=body===undefined?undefined:JSON.stringify(body);
  const headers={'Fineract-Platform-TenantId':tenant,...(authorization?{Authorization:authorization}:{}),
   ...(token?{'Fineract-Platform-TFA-Token':token}:{}),...(data?{'Content-Type':'application/json','Content-Length':Buffer.byteLength(data)}:{})};
  const req=http.request(origin+url,{method,headers,timeout:20000},res=>{
   const chunks=[];res.on('data',c=>chunks.push(c));res.on('end',()=>{let value;try{value=JSON.parse(Buffer.concat(chunks).toString());}catch(_){value={};}resolve({status:res.statusCode,headers:res.headers,body:value});});
  });req.on('error',reject);req.on('timeout',()=>req.destroy(new Error('Local API timeout')));req.end(data);
 });
}
const pass=(name,condition)=>{assert.ok(condition,name);checks.push(name);console.log('PASS: '+name);};
function totp(secret){
 const alphabet='ABCDEFGHIJKLMNOPQRSTUVWXYZ234567';let bits='';
 for(const letter of secret)bits+=alphabet.indexOf(letter).toString(2).padStart(5,'0');
 const bytes=Buffer.from(bits.match(/.{8}/g).map(n=>parseInt(n,2))),counter=Buffer.alloc(8);
 counter.writeBigUInt64BE(BigInt(Math.floor(Date.now()/30000)));
 const hash=crypto.createHmac('sha1',bytes).update(counter).digest(),offset=hash[hash.length-1]&15;
 return String((hash.readUInt32BE(offset)&0x7fffffff)%1000000).padStart(6,'0');
}
async function main(){
 const username='mfaqa'+Date.now(),password=crypto.randomBytes(20).toString('base64url')+'Aa1!',authorization=basic(username,password);
 let r=await request('/authentication','POST',{username:'bancro',password:admin},adminAuth);
 pass('Existing local administrator can authenticate',r.status===200&&r.body.authenticated===true);
 r=await request('/users','POST',{username,firstname:'MFA',lastname:'Local Test',password,repeatPassword:password,officeId:1,roles:[1],sendPasswordToEmail:false,passwordNeverExpires:true},adminAuth);
 pass('Create isolated MFA test account without email',r.status===200);
 const id=r.body.resourceId;
 r=await request('/users','GET',undefined,adminAuth);
 pass('User listing exposes unconfigured MFA status before enrollment',r.status===200&&r.body.find(u=>u.id===id)?.mfaConfigured===false);
 r=await request('/authentication','POST',{username,password},authorization);
 pass('Password login requires MFA setup',r.status===200&&r.body.isTwoFactorAuthenticationRequired&&r.body.mfaSetupRequired&&!r.body.mfaConfigured);
 r=await request('/twofactor/status','GET',undefined);
 pass('Anonymous requests cannot read MFA status',r.status===401);
 r=await request('/offices','GET',undefined,authorization);
 pass('Password alone cannot access protected APIs',r.status===403);
 r=await request('/twofactor/status','GET',undefined,authorization);
 pass('Authenticated user can retrieve pending MFA status',r.status===200&&!r.body.mfaConfigured&&r.body.mfaSetupRequired);
 r=await request('/twofactor/setup','POST',{},authorization);
 pass('Authenticator QR setup succeeds without SMTP',r.status===200&&r.body.otpauthUri?.startsWith('otpauth://totp/')&&/^[A-Z2-7]{32}$/.test(r.body.secret));
 pass('Provisioning response cannot be cached',r.headers['cache-control']==='no-store');
 const secret=r.body.secret,expiry=r.body.expiresAtEpochMillis;
 r=await request('/twofactor/setup','POST',{},authorization);
 pass('Reloading setup preserves the pending QR and original expiry',r.status===200&&r.body.secret===secret&&r.body.expiresAtEpochMillis===expiry);
 r=await request('/twofactor/validate','POST',{token:'invalid'},authorization);
 pass('Invalid authenticator code is rejected with a recoverable response',r.status===400);
 const code=totp(secret);
 r=await request('/twofactor/validate','POST',{token:code},authorization);
 pass('Authenticator code confirms enrollment and issues an MFA session',r.status===200&&!!r.body.token&&r.body.recoveryCodes?.length===8);
 const token=r.body.token,recovery=r.body.recoveryCodes[0];
 r=await request('/offices','GET',undefined,authorization,token);
 pass('MFA session grants protected API access',r.status===200);
 r=await request('/users/'+id,'GET',undefined,adminAuth);
 pass('User retrieval exposes configured and enabled MFA status',r.status===200&&r.body.mfaConfigured&&r.body.mfaEnabled&&!r.body.mfaSetupRequired);
 r=await request('/users','GET',undefined,adminAuth);
 pass('User listing cache refreshes after MFA enrollment',r.status===200&&r.body.find(u=>u.id===id)?.mfaConfigured===true);
 r=await request('/users/'+id+'?template=true','GET',undefined,adminAuth);
 pass('Templated user retrieval preserves MFA status',r.status===200&&r.body.mfaConfigured===true);
 r=await request('/twofactor/status','GET',undefined,authorization);
 pass('Status response contains no provisioning secret',r.status===200&&r.body.mfaConfigured&&!('secret' in r.body)&&!('otpauthUri' in r.body));
 r=await request('/twofactor/setup','POST',{},authorization);
 pass('Existing authenticators cannot be silently replaced',r.status===409);
 r=await request('/twofactor/validate','POST',{token:code},authorization);
 pass('Replayed authenticator code is rejected',r.status===400);
 r=await request('/twofactor/validate','POST',{token:recovery},authorization);
 pass('Saved recovery code can recover a session without email',r.status===200&&!!r.body.token);
 r=await request('/twofactor/validate','POST',{token:recovery},authorization);
 pass('Recovery codes can only be consumed once',r.status===400);
 fs.writeFileSync(path.join(runtime,'authenticator-api-checks.json'),JSON.stringify({passed:checks.length,checks,tenant,origin},null,2));
 console.log('Local authenticator API checks passed: '+checks.length);
}
main().catch(error=>{console.error(error.name+': '+String(error.message).replaceAll(admin,'[redacted]'));process.exitCode=1;});
