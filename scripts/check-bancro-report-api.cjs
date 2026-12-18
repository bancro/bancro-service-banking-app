const fs=require('node:fs'),path=require('node:path');
const runtime=path.resolve(process.argv[2]||'C:/workspace/bancro-test-runtime/local-stack');const password=fs.readFileSync(path.join(runtime,'credentials/admin'),'utf8').trim();
const origin='http://127.0.0.1:18089/fineract-provider/api/v1';const headers={'Fineract-Platform-TenantId':'bancro-local',Authorization:'Basic '+Buffer.from('bancro:'+password).toString('base64')};
const manifest=JSON.parse(fs.readFileSync(path.resolve('../BancroCore.Api/fineract-provider/src/main/resources/bancro/reports/manifest.json'),'utf8'));
const outcomes=[];
function value(p){if(p.format==='date')return /start|from/.test(p.variable)?'2020-01-01':'2030-12-31';if(/currency/.test(p.variable))return '-1';if(/branch|office/.test(p.variable))return '1';if(/partype|obligdate/.test(p.variable))return '1';if(/accountno|savingsaccountno/.test(p.variable))return 'QA-nonexistent-account';return '-1';}
function csvRecords(buffer){const text=buffer.toString('utf8');let quoted=false,count=0;for(let i=0;i<text.length;i++){if(text[i]==='"'){if(quoted&&text[i+1]==='"')i++;else quoted=!quoted;}else if(text.charCodeAt(i)===10&&!quoted)count++;}if(text.length&&text.charCodeAt(text.length-1)!==10)count++;return count;}
async function get(url){const r=await fetch(origin+url,{headers,signal:AbortSignal.timeout(45000)});const raw=Buffer.from(await r.arrayBuffer());let json;try{json=JSON.parse(raw);}catch{}return {status:r.status,raw,json,type:r.headers.get('content-type')};}
(async()=>{
 for(const report of manifest){if(report.blocked){outcomes.push({name:report.name,blocked:report.blocked});continue;}
 const params=new URLSearchParams(report.parameters.map(p=>['R_'+p.variable,value(p)]));params.set('paged','true');params.set('offset','0');params.set('limit','1');
 const base='/runreports/'+encodeURIComponent(report.name);let r;
 try{r=await get(base+'?'+params);const row={name:report.name,status:r.status,paged:r.status===200&&Array.isArray(r.json?.data)&&typeof r.json?.totalFilteredRecords==='number',rows:r.json?.totalFilteredRecords};
 if(row.paged){params.delete('paged');params.delete('offset');params.delete('limit');params.set('exportCSV','true');const csv=await get(base+'?'+params);row.csv=csv.status===200&&/csv|text/.test(csv.type);row.csvRecords=csvRecords(csv.raw);row.fullCsv=row.csvRecords===row.rows+1;params.delete('exportCSV');params.set('exportPDF','true');const pdf=await get(base+'?'+params);row.pdf=pdf.status===200&&pdf.raw.subarray(0,4).toString()==='%PDF';}
 else row.error=r.json?.defaultUserMessage||r.json?.message||r.json?.error||r.raw.toString().slice(0,200);
 outcomes.push(row);console.log((row.paged&&row.csv&&row.fullCsv&&row.pdf?'PASS: ':'FAIL: ')+report.name+' '+JSON.stringify(row));
 }catch(e){outcomes.push({name:report.name,error:e.name});console.log('FAIL: '+report.name+' '+e.name);}
 }
 const catalogue=await get('/reports');const registered=catalogue.status===200&&Array.isArray(catalogue.json)&&manifest.every(r=>catalogue.json.some(x=>x.reportName===r.name&&x.reportType==='Bancro'&&x.useReport!==false));const noActiveLegacy=catalogue.status===200&&Array.isArray(catalogue.json)&&!catalogue.json.some(x=>x.reportType==='Pentaho'&&x.useReport!==false);console.log((registered&&noActiveLegacy?'PASS: ':'FAIL: ')+'All 48 replacements are registered and no legacy Pentaho report is active');if(!registered||!noActiveLegacy)process.exitCode=1;
 fs.writeFileSync(path.join(runtime,'report-api-checks.json'),JSON.stringify({catalogue:{registered,noActiveLegacy},source:'isolated native MySQL API, synthetic records; financial parity is a separate acceptance step',outcomes},null,2));
 const passing=outcomes.filter(o=>o.paged&&o.csv&&o.fullCsv&&o.pdf).length;console.log('Native report paging/CSV/PDF checks passed: '+passing+'; blocked or failing: '+(outcomes.length-passing));if(passing!==manifest.length)process.exitCode=1;
})().catch(e=>{console.error(String(e.message).replaceAll(password,'[redacted]'));process.exitCode=1;});
