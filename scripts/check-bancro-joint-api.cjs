/* Isolated acceptance checks: never target a deployed tenant or an existing MySQL service. */
const fs=require('node:fs'),path=require('node:path'),http=require('node:http'),crypto=require('node:crypto'),assert=require('node:assert/strict');
const runtime=path.resolve(process.argv[2]||'C:/workspace/bancro-test-runtime/local-stack');
const origin='http://127.0.0.1:18089/fineract-provider/api/v1',tenant='bancro-local';
const password=fs.readFileSync(path.join(runtime,'credentials/admin'),'utf8').trim();
const basic=(u,p)=>'Basic '+Buffer.from(u+':'+p).toString('base64');const admin={authorization:basic('bancro',password)};
const checks=[];
function request(url,method='GET',body,user=admin,file=false){return new Promise((resolve,reject)=>{
 let data,contentType;
 if(file){const boundary='BancroQA'+crypto.randomBytes(12).toString('hex');contentType='multipart/form-data; boundary='+boundary;data=Buffer.concat([Buffer.from('--'+boundary+'\r\nContent-Disposition: form-data; name="file"; filename="signed.pdf"\r\nContent-Type: application/pdf\r\n\r\n'),body,Buffer.from('\r\n--'+boundary+'--\r\n')]);}
 else if(body!==undefined){data=Buffer.from(JSON.stringify(body));contentType='application/json';}
 const headers={'Fineract-Platform-TenantId':tenant,...(user?.authorization?{Authorization:user.authorization}:{}),...(user?.token?{'Fineract-Platform-TFA-Token':user.token}:{}),...(data?{'Content-Type':contentType,'Content-Length':data.length}:{})};
 const req=http.request(origin+url,{method,headers,timeout:25000},res=>{const chunks=[];res.on('data',v=>chunks.push(v));res.on('end',()=>{const raw=Buffer.concat(chunks);let value;try{value=JSON.parse(raw.toString());}catch{value={};}resolve({status:res.statusCode,body:value,headers:res.headers,raw});});});req.on('error',reject);req.on('timeout',()=>req.destroy(new Error('Local request timeout')));req.end(data);
});}
function check(name,ok,r){if(!ok){const message=r?.body?.message||(r?.body?.errors||[]).map(e=>String(e.parameterName)+': '+e.defaultUserMessage).join('; ')||r?.body?.defaultUserMessage||'';throw new Error(name+': status '+r?.status+' '+message);}checks.push(name);console.log('PASS: '+name);}
async function post(url,body,user=admin){const r=await request(url,'POST',body,user);check('Create '+url.split('?')[0],r.status===200,r);return r.body;}
function code(secret){const alphabet='ABCDEFGHIJKLMNOPQRSTUVWXYZ234567';let bits='';for(const c of secret)bits+=alphabet.indexOf(c).toString(2).padStart(5,'0');const key=Buffer.from(bits.match(/.{8}/g).map(x=>parseInt(x,2))),counter=Buffer.alloc(8);counter.writeBigUInt64BE(BigInt(Math.floor(Date.now()/30000)));const hash=crypto.createHmac('sha1',key).update(counter).digest();return String((hash.readUInt32BE(hash.at(-1)&15)&0x7fffffff)%1000000).padStart(6,'0');}
async function enroll(user){let r=await request('/self/twofactor/setup','POST',{},user);check('Self-service QR onboarding without email',r.status===200&&!!r.body.secret,r);r=await request('/self/twofactor/validate','POST',{token:code(r.body.secret)},user);check('Self-service authenticator verification',r.status===200&&!!r.body.token,r);user.token=r.body.token;}
function testPassword(){let value;do{value=crypto.randomBytes(20).toString('base64url')+'Aa1!';}while(/(.)\1/.test(value));return value;}
async function main(){
 const stamp=Date.now().toString(),today=new Date().toISOString().slice(0,10);
 let date=today,r=await request('/businessdate');
 if(r.status===200){const item=Array.isArray(r.body)?r.body.find(v=>v.type==='BUSINESS_DATE'):r.body;if(item?.date){date=Array.isArray(item.date)?item.date.map((v,i)=>i?String(v).padStart(2,'0'):v).join('-'):String(item.date);}}
 let payments=await request('/paymenttypes');let cashType=payments.body.find(v=>v.isCashPayment)?.id;if(!cashType){cashType=(await post('/paymenttypes',{name:'Joint QA Cash '+stamp,isCashPayment:true,position:1})).resourceId;}
 const clients=[];
 for(let i=1;i<=3;i++){const c=await post('/clients',{officeId:1,firstname:'JointQA',lastname:'Holder'+i+stamp,active:true,activationDate:date,dateFormat:'yyyy-MM-dd',locale:'en',legalFormId:1});clients.push(c.clientId||c.resourceId);}
 const p=await post('/savingsproducts',{name:'Joint QA '+stamp,shortName:stamp.slice(-4),currencyCode:'NGN',digitsAfterDecimal:2,inMultiplesOf:1,nominalAnnualInterestRate:0,interestCompoundingPeriodType:1,interestPostingPeriodType:4,interestCalculationType:1,interestCalculationDaysInYearType:365,accountingRule:1,locale:'en',minRequiredOpeningBalance:0,allowOverdraft:false,withdrawalFeeForTransfers:false,enforceMinRequiredBalance:false,withHoldTax:false});
 const a=await post('/savingsaccounts',{clientId:clients[0],productId:p.resourceId,submittedOnDate:date,dateFormat:'yyyy-MM-dd',locale:'en'});const account=a.savingsId||a.resourceId;
 await post('/savingsaccounts/'+account+'?command=approve',{approvedOnDate:date,dateFormat:'yyyy-MM-dd',locale:'en'});
 await post('/savingsaccounts/'+account+'?command=activate',{activatedOnDate:date,dateFormat:'yyyy-MM-dd',locale:'en'});
 const deposit=await post('/savingsaccounts/'+account+'/transactions?command=deposit',{transactionDate:date,transactionAmount:1000,paymentTypeId:cashType,dateFormat:'yyyy-MM-dd',locale:'en'});
 const users=[];
 for(let i=0;i<3;i++){const username='jointqa'+i+stamp,pass=testPassword();const u=await post('/users',{username,firstname:'Joint',lastname:'Signatory'+i,password:pass,repeatPassword:pass,officeId:1,roles:[1],isSelfServiceUser:true,clients:[clients[i]],sendPasswordToEmail:false,passwordNeverExpires:true});users.push({id:u.resourceId,authorization:basic(username,pass)});}
 for(let i=0;i<2;i++)await post('/bancro/kyc/'+clients[0],{personId:clients[i],accountId:account,accountType:'JOINT',role:'JOINT_HOLDER'});
 r=await request('/bancro/joint-accounts/'+account+'/mandate','PUT',{holder1Id:clients[0],user1Id:users[0].id,holder2Id:clients[1],user2Id:users[1].id});check('Activate two independent signatories',r.status===200,r);
 const base='/bancro/joint-accounts/'+account+'/withdrawals';const key=crypto.randomUUID();
 r=await request(base,'POST',{amount:7,narration:'Default payment method check',idempotencyKey:crypto.randomUUID()});check('Staff form resolves the configured cash payment method',r.status===200&&!!r.body.payment_type_id,r);
 r=await request(base,'POST',{amount:100,paymentTypeId:cashType,narration:'QA signed instruction',idempotencyKey:key});check('Prepare joint withdrawal without moving funds',r.status===200&&r.body.status==='PENDING_EVIDENCE',r);const id=r.body.id,self='/self/bancro/joint-withdrawals/'+id,staff='/bancro/joint-accounts/withdrawals/'+id;
 r=await request(base,'POST',{amount:100,paymentTypeId:cashType,narration:'QA signed instruction',idempotencyKey:key});check('Request retry returns the same request',r.status===200&&r.body.id===id,r);
 r=await request(base,'POST',{amount:101,paymentTypeId:cashType,narration:'QA signed instruction',idempotencyKey:key});check('Retry key cannot change amount',r.status===409,r);
 r=await request('/savingsaccounts/'+account+'/transactions?command=withdrawal','POST',{transactionDate:date,transactionAmount:100,paymentTypeId:cashType,dateFormat:'yyyy-MM-dd',locale:'en'});check('Native direct withdrawal cannot bypass consent',r.status===409,r);
 r=await request('/savingsaccounts/'+account+'/transactions/'+deposit.resourceId+'?command=undo','POST',{});check('Deposit reversal cannot bypass the joint debit guard',r.status===409,r);
 r=await request(self,'GET',undefined,users[0]);check('Password alone cannot read signatory withdrawal details',r.status===403,r);
 for(const user of users)await enroll(user);
 r=await request(self,'GET',undefined,users[2]);check('Unrelated authenticated client cannot view another request',r.status===404,r);
 r=await request(self+'/decision','POST',{decision:'APPROVED'},users[0]);check('Approval requires both evidence documents',r.status===409,r);
 const pdf=Buffer.from('%PDF-1.4\nBancro isolated QA evidence\n%%EOF');
 r=await request(self+'/evidence','POST',pdf,users[0],true);check('First signatory uploads their evidence',r.status===200&&r.body.status==='PENDING_EVIDENCE',r);
 r=await request(self+'/decision','POST',{decision:'APPROVED'},users[0]);check('One uploaded document is insufficient',r.status===409,r);
 r=await request(self+'/evidence','POST',pdf,users[1],true);check('Second signatory uploads separate evidence',r.status===200&&r.body.status==='PENDING_APPROVAL',r);
 r=await request(self+'/evidence','POST',pdf,users[0],true);check('Uploaded evidence cannot be silently replaced',r.status===409,r);
 r=await request(self+'/evidence/'+clients[1],'GET',undefined,users[0]);check('Evidence download is private and immutable',r.status===200&&r.raw.equals(pdf)&&r.headers['cache-control']==='no-store'&&r.headers['x-content-type-options']==='nosniff',r);
 r=await request(self+'/decision','POST',{decision:'APPROVED'},users[0]);check('First authenticated approval keeps withdrawal pending',r.status===200&&r.body.status==='PENDING_APPROVAL',r);
 r=await request(staff+'/execute','POST',{evidenceReviewed:true});check('One approval cannot release funds',r.status===409,r);
 r=await request(self+'/decision','POST',{decision:'APPROVED'},users[1]);check('Both authenticated approvals unlock bank review',r.status===200&&r.body.status==='APPROVED',r);
 r=await request(staff+'/execute','POST',{evidenceReviewed:false});check('Bank must review both uploaded documents',r.status===400,r);
 const releases=await Promise.all([request(staff+'/execute','POST',{evidenceReviewed:true}),request(staff+'/execute','POST',{evidenceReviewed:true})]);
 check('Concurrent bank releases return one native transaction',releases.every(v=>v.status===200&&v.body.status==='EXECUTED')&&releases[0].body.transaction_id===releases[1].body.transaction_id,releases.find(v=>v.status!==200));
 r=await request('/savingsaccounts/'+account+'?associations=transactions');check('Native account balance debited exactly once',r.status===200&&Number(r.body.summary.accountBalance)===900,r);
 const withdrawals=(r.body.transactions||[]).filter(t=>t.transactionType?.withdrawal||t.type?.withdrawal);check('Exactly one native withdrawal exists',withdrawals.length===1,r);
 r=await request(self+'/decision','POST',{decision:'REJECTED',note:'Too late'},users[0]);check('Executed withdrawal consent cannot be altered',r.status===409,r);
 fs.writeFileSync(path.join(runtime,'joint-api-checks.json'),JSON.stringify({passed:checks.length,checks,tenant,origin},null,2));console.log('Joint withdrawal local API checks passed: '+checks.length);
}
main().catch(e=>{console.error(e.name+': '+String(e.message).replaceAll(password,'[redacted]'));process.exitCode=1;});
