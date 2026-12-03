const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const runtime=path.resolve(process.argv[2]||'C:/workspace/bancro-test-runtime/local-stack');const password=fs.readFileSync(path.join(runtime,'credentials/admin'),'utf8').trim();
const origin='http://127.0.0.1:18089/fineract-provider/api/v1';const headers={'Fineract-Platform-TenantId':'bancro-local',Authorization:'Basic '+Buffer.from('bancro:'+password).toString('base64')};const checks=[];
async function request(url,method='GET',body){const multipart=body instanceof FormData;const r=await fetch(origin+url,{method,headers:{...headers,...(body&&!multipart?{'Content-Type':'application/json'}:{})},body:body?(multipart?body:JSON.stringify(body)):undefined,signal:AbortSignal.timeout(45000)});const raw=Buffer.from(await r.arrayBuffer());let data;try{data=JSON.parse(raw);}catch{data=null;}return {status:r.status,body:data,raw,headers:r.headers};}
function check(name,condition,r){if(!condition)throw new Error(name+' failed: HTTP '+r?.status+' '+JSON.stringify(r?.body).slice(0,650));checks.push(name);console.log('PASS: '+name);}
function upload(text,mode='CREATE',version,key,confirm=false){const data=new FormData();data.append('file',new Blob([text],{type:'text/csv'}),'data.csv');data.append('mode',mode);if(version)data.append('schemaVersion',version);if(key)data.append('idempotencyKey',key);data.append('confirmUpdate',String(confirm));return data;}
async function main(){
 let r=await request('/bancro/activity?limit=10');check('Activity Trail native MySQL query handles mixed collations',r.status===200&&Array.isArray(r.body),r);
 r=await request('/bancro/activity/summary');check('Activity Trail summary query works',r.status===200&&typeof r.body.today==='number',r);
 const suffix=Date.now().toString(36),table='QA_Form_'+suffix;const ids=[];
 for(let i=0;i<2;i++){r=await request('/staff','POST',{firstname:'Form',lastname:'QA'+suffix+i,officeId:1,isLoanOfficer:false,joiningDate:'2026-01-01',dateFormat:'yyyy-MM-dd',locale:'en'});check('Create scoped staff fixture '+i,r.status===200&&r.body.resourceId,r);ids.push(r.body.resourceId);}
 r=await request('/datatables','POST',{datatableName:table,apptableName:'m_staff',multiRow:false,columns:[{name:'Consent',type:'Boolean',mandatory:true},{name:'Amount',type:'Decimal',mandatory:false},{name:'ReviewDate',type:'Date',mandatory:false}]});check('Native custom form registers on staff records',r.status===200,r);
 const base='/bancro/form-imports/'+encodeURIComponent(table);
 r=await request('/bancro/form-imports');check('Form appears in role-scoped catalog',r.status===200&&r.body.some(t=>t.name===table&&t.entity==='m_staff'),r);
 r=await request(base+'/schema');check('Schema identifies boolean, decimal, date and permissions',r.status===200&&r.body.columns.length===3&&r.body.canCreate&&r.body.columns.some(c=>c.name==='Consent'&&c.type==='BOOLEAN'),r);const schema=r.body;
 r=await request(base+'/template?format=csv&entityId='+ids[0]);check('CSV template contains actual record ID and field names',r.status===200&&r.raw.toString().includes('entity_id')&&r.raw.toString().includes(String(ids[0])),r);
 r=await request(base+'/template?format=xlsx');check('Excel template is a real downloadable workbook',r.status===200&&r.raw.subarray(0,2).toString()==='PK'&&r.headers.get('cache-control')==='no-store',r);
 const csv='entity_id,Consent,Amount,ReviewDate\r\n'+ids[0]+',No,0,2026-12-03\r\n'+ids[1]+',Yes,12.34,2026-12-04';
 r=await request(base+'/preview','POST',upload(csv));check('Preview validates both real staff records',r.status===200&&r.body.valid&&r.body.totalRows===2,r);
 r=await request('/datatables/'+encodeURIComponent(table)+'/'+ids[0]+'?genericResultSet=true');check('Preview leaves the native form unchanged',r.status===200&&r.body?.data?.length===0,r);
 r=await request(base+'/preview','POST',upload('entity_id,Consent,Amount,ReviewDate\n'+ids[0]+',,abc,2026-02-30'));check('Preview returns required, numeric and invalid-date field errors',r.status===200&&!r.body.valid&&r.body.errors.length===3,r);
 r=await request(base+'/preview','POST',upload('entity_id,Consent,Amount,ReviewDate\n999999999,Yes,1,'));check('Unknown linked record is rejected',r.status===200&&!r.body.valid,r);
 const key=crypto.randomUUID();r=await request(base+'/commit','POST',upload(csv,'CREATE',schema.version,key));check('Atomic import saves both native entries',r.status===200&&r.body.rows===2&&!r.body.replayed,r);const receipt=r.body.id;
 r=await request(base+'/commit','POST',upload(csv,'CREATE',schema.version,key));check('Same retry returns the original receipt without duplicates',r.status===200&&r.body.id===receipt&&r.body.replayed,r);
 r=await request('/datatables/'+encodeURIComponent(table)+'/'+ids[0]+'?genericResultSet=true');const headersNative=r.body.columnHeaders;const values=r.body.data[0].row;check('Native entry preserves false and zero',r.status===200&&[false,0,'0'].includes(values[headersNative.findIndex(c=>c.columnName==='Consent')])&&Number(values[headersNative.findIndex(c=>c.columnName==='Amount')])===0,r);
 r=await request(base+'/preview','POST',upload(csv));check('Create mode prevents overwriting existing single entries',r.status===200&&!r.body.valid,r);
 const update='entity_id,Consent,Amount,ReviewDate\n'+ids[0]+',Yes,,';
 r=await request(base+'/preview','POST',upload(update,'UPDATE'));check('Explicit update mode validates existing entries',r.status===200&&r.body.valid,r);
 r=await request(base+'/commit','POST',upload(update,'UPDATE',schema.version,crypto.randomUUID()));check('Update requires explicit confirmation',r.status===400,r);
 r=await request(base+'/commit','POST',upload(update,'UPDATE',schema.version,crypto.randomUUID(),true));check('Confirmed update saves without creating a duplicate',r.status===200&&r.body.rows===1,r);
 r=await request('/datatables/'+encodeURIComponent(table)+'/'+ids[0]+'?genericResultSet=true');check('Blank optional update cells clear existing native values',r.status===200&&r.body.data[0].row[r.body.columnHeaders.findIndex(c=>c.columnName==='Amount')]===null,r);
 r=await request(base+'/history');check('User import history contains successful receipts only',r.status===200&&r.body.length===2&&r.body.some(x=>x.id===receipt),r);
 r=await request(base+'/commit','POST',upload(csv,'CREATE','stale',crypto.randomUUID()));check('Stale schema cannot import',r.status===400||r.status===409,r);
 fs.writeFileSync(path.join(runtime,'forms-api-checks.json'),JSON.stringify({passed:checks.length,checks,tenant:'bancro-local',origin},null,2));console.log('Custom form native API checks passed: '+checks.length);
}
main().catch(e=>{console.error(String(e.message).replaceAll(password,'[redacted]'));process.exitCode=1;});
