const fs=require('node:fs'),path=require('node:path'),puppeteer=require('puppeteer');
const crypto=require('node:crypto');
function totp(secret){const alphabet='ABCDEFGHIJKLMNOPQRSTUVWXYZ234567';let bits='';for(const c of secret)bits+=alphabet.indexOf(c).toString(2).padStart(5,'0');const key=Buffer.from(bits.match(/.{8}/g).map(b=>parseInt(b,2))),counter=Buffer.alloc(8);counter.writeBigUInt64BE(BigInt(Math.floor(Date.now()/30000)));const hash=crypto.createHmac('sha1',key).update(counter).digest(),off=hash[19]&15;return String((hash.readUInt32BE(off)&0x7fffffff)%1000000).padStart(6,'0');}
const runtime=path.resolve(process.argv[2]||'C:/workspace/bancro-test-runtime/local-stack');const password=fs.readFileSync(path.join(runtime,'credentials/admin'),'utf8').trim();const checks=[],failures=[];let browser;
function check(name,passed,detail){(passed?checks:failures).push({name,detail});console.log((passed?'PASS: ':'FAIL: ')+name+(detail?' - '+detail:''));}
(async()=>{try{
 browser=await puppeteer.launch({executablePath:'C:/Program Files/Google/Chrome/Application/chrome.exe',headless:true,pipe:true,timeout:20000,userDataDir:path.join(runtime,'ui-validation-profile'),args:['--no-sandbox','--disable-gpu','--no-first-run','--disable-extensions']});
 const page=await browser.newPage();await page.setViewport({width:1440,height:1000});const errors=[];page.on('pageerror',e=>errors.push(String(e.message).replaceAll(password,'[redacted]')));
 await page.goto('http://127.0.0.1:14200/#/login',{waitUntil:'domcontentloaded',timeout:60000});
 await page.waitForSelector('input[formcontrolname="username"]',{timeout:45000});check('Local login screen renders',true);
 await page.type('input[formcontrolname="username"]','bancro');await page.type('input[formcontrolname="password"]',password);
 const response=page.waitForResponse(r=>r.url().includes('/authentication')&&r.request().method()==='POST',{timeout:45000});await page.click('#login-form button.login-button');const auth=await response;check('Browser authentication succeeds through local proxy',auth.status()===200,'HTTP '+auth.status());
 await page.waitForFunction(()=>!document.querySelector('input[formcontrolname="password"]'),{timeout:45000});check('Browser reaches authenticated application',!page.url().includes('/login'));
 await page.goto('http://127.0.0.1:14200/#/data-import',{waitUntil:'domcontentloaded',timeout:45000});await page.waitForSelector('#standard-import-title',{timeout:45000});check('Import hub renders supported native workflows',await page.$$eval('.import-option',els=>els.length)>=10);
 await page.$$eval('.mat-tab-label',nodes=>nodes.find(n=>n.textContent.trim()==='Custom data forms')?.click());await page.waitForSelector('#form-import-title',{timeout:30000});check('Custom form import tab renders',true);
 const body=await page.$eval('body',el=>el.innerText);check('Custom form screen explains record links and limits',body.includes('entity_id')&&body.includes('500'));
 await page.setViewport({width:390,height:844});await new Promise(resolve=>setTimeout(resolve,300));check('Import workspace fits a narrow viewport',await page.evaluate(()=>document.querySelector('.bancro-workspace')?.getBoundingClientRect().width<=window.innerWidth));

 await page.setViewport({width:1440,height:1000});
 const api=async(url,body)=>{const response=await fetch('http://127.0.0.1:14200/fineract-provider/api/v1'+url,{method:body?'POST':'GET',headers:{'Fineract-Platform-TenantId':'bancro-local',Authorization:'Basic '+Buffer.from('bancro:'+password).toString('base64'),...(body?{'Content-Type':'application/json'}:{})},body:body?JSON.stringify(body):undefined});const result=await response.json();if(!response.ok)throw new Error('Fixture API '+url+' HTTP '+response.status);return result;};

 // Validate every native catalogue download and history endpoint against the running backend.
 const catalogue=fs.readFileSync(path.join(__dirname,'../src/app/organization/bulk-import/view-bulk-import/bulk-imports.ts'),'utf8');
 const imports=[...catalogue.matchAll(/name: '([^']+)',\s*entityType: '([^']+)',\s*urlSuffix: '([^']+)'/g)];
 for(const [,name,entityType,urlSuffix] of imports){
  for(const legalForm of name==='Clients'?['CLIENTS_PERSON','CLIENTS_ENTITY']:['']){
   const query=new URLSearchParams({dateFormat:'yyyy-MM-dd',locale:'en',officeId:'1',...(legalForm?{legalFormType:legalForm}:{})});
   const result=await fetch('http://127.0.0.1:14200/fineract-provider/api/v1'+urlSuffix+'/downloadtemplate?'+query,{headers:{'Fineract-Platform-TenantId':'bancro-local',Authorization:'Basic '+Buffer.from('bancro:'+password).toString('base64')},signal:AbortSignal.timeout(45000)});
   const data=Buffer.from(await result.arrayBuffer());
   check(name+' '+legalForm+' native import template downloads',result.status===200&&data.length>100&&(data.subarray(0,2).toString()==='PK'||data.subarray(0,4).toString('hex')==='d0cf11e0'),'HTTP '+result.status);
  }
  const history=await api('/imports?entityType='+entityType);check(name+' import history endpoint returns a list',Array.isArray(history));
 }
 const suffix=Date.now().toString(36),table='UI_Form_'+suffix;
 const staff=await api('/staff',{firstname:'UI',lastname:'Forms '+suffix,officeId:1,isLoanOfficer:false,joiningDate:'2026-01-01',dateFormat:'yyyy-MM-dd',locale:'en'});
 await api('/datatables',{datatableName:table,apptableName:'m_staff',multiRow:false,columns:[{name:'Consent',type:'Boolean',mandatory:true},{name:'Amount',type:'Decimal',mandatory:false}]});
 await page.goto('http://127.0.0.1:14200/#/organization/employees/'+staff.resourceId,{waitUntil:'domcontentloaded',timeout:45000});
 await page.waitForSelector('.record-forms mat-select',{timeout:45000});await page.click('.record-forms mat-select');
 await page.waitForSelector('.mat-option',{timeout:10000});await page.$$eval('.mat-option',(nodes,name)=>nodes.find(n=>n.textContent.trim()===name)?.click(),table);await page.waitForSelector('.mat-select-panel',{hidden:true});
 await page.waitForSelector('.record-data button.bc-primary',{timeout:30000});await page.waitForFunction(name=>document.querySelector('.record-data h3')?.textContent.trim()===name,{},table);await page.click('.record-data button.bc-primary');
 await page.waitForSelector('mat-dialog-container input[inputmode="decimal"]');await page.type('mat-dialog-container input[inputmode="decimal"]','0');
 await page.click('mat-dialog-container mat-select');await page.waitForSelector('.mat-option');await page.$$eval('.mat-option',nodes=>nodes.find(n=>n.textContent.trim()==='No')?.click());await page.waitForSelector('.mat-select-panel',{hidden:true});
 const save=page.waitForResponse(r=>r.url().includes('/datatables/'+table+'/')&&r.request().method()==='POST',{timeout:30000});await page.click('mat-dialog-container button[type="submit"]');check('Manual staff form saves No and zero through the browser',(await save).status()===200);
 await page.waitForSelector('.data-detail-grid',{timeout:30000});check('Saved custom data is visible on the staff record',await page.$eval('.data-detail-grid',el=>el.innerText.includes('No')&&el.innerText.includes('0')));
 await page.$$eval('.record-data button',nodes=>nodes.find(n=>n.textContent.trim()==='Edit details')?.click());await page.waitForSelector('mat-dialog-container input[inputmode="decimal"]');check('Edit dialog preserves recorded zero',await page.$eval('mat-dialog-container input[inputmode="decimal"]',el=>el.value==='0'));
 await page.$$eval('mat-dialog-container button',nodes=>nodes.find(n=>n.textContent.trim()==='Cancel')?.click());await page.waitForSelector('mat-dialog-container',{hidden:true});check('Cancelling edit leaves the record available',!!await page.$('.data-detail-grid'));


 for(const [kind,legalFormId] of [['Person',1],['Entity',2]]) {
  const clientBody=legalFormId===1?{firstname:'UI',lastname:'Person '+suffix}:{fullname:'UI Entity '+suffix};
  const createClient=()=>api('/clients',{...clientBody,officeId:1,legalFormId,active:true,activationDate:'2026-01-01',dateFormat:'yyyy-MM-dd',locale:'en'});
  const owner=await createClient(),importOwner=await createClient(),formName='UI_'+kind+'_'+suffix;
  await api('/datatables',{datatableName:formName,apptableName:'m_client',entitySubType:kind,multiRow:false,columns:[{name:'Consent',type:'Boolean',mandatory:true},{name:'Amount',type:'Decimal',mandatory:false}]});
  await page.goto('http://127.0.0.1:14200/#/clients/'+(owner.clientId||owner.resourceId)+'/datatables/'+formName,{waitUntil:'domcontentloaded',timeout:45000});await page.waitForSelector('.record-data button.bc-primary',{timeout:30000});await page.waitForFunction(name=>document.querySelector('.record-data h3')?.textContent.trim()===name,{},formName);await page.click('.record-data button.bc-primary');await page.waitForSelector('mat-dialog-container input[inputmode="decimal"]');await page.type('mat-dialog-container input[inputmode="decimal"]','0');await page.click('mat-dialog-container mat-select');await page.waitForSelector('.mat-option');await page.$$eval('.mat-option',nodes=>nodes.find(n=>n.textContent.trim()==='No')?.click());await page.waitForSelector('.mat-select-panel',{hidden:true});
  await page.waitForFunction(()=>!document.querySelector('mat-dialog-container button[type="submit"]')?.disabled,{timeout:10000});
  const saved=page.waitForResponse(r=>r.url().includes('/datatables/'+formName+'/')&&r.request().method()==='POST',{timeout:30000});await page.click('mat-dialog-container button[type="submit"]');check(kind+' record custom form saves through the browser',(await saved).status()===200);await page.waitForSelector('.data-detail-grid');
  const csvPath=path.join(runtime,'ui-import-'+kind.toLowerCase()+'.csv');fs.writeFileSync(csvPath,'entity_id,Consent,Amount\r\n'+(importOwner.clientId||importOwner.resourceId)+',No,0');
  await page.goto('http://127.0.0.1:14200/#/data-import?datatable='+formName+'&entityId='+(importOwner.clientId||importOwner.resourceId),{waitUntil:'domcontentloaded',timeout:45000});await page.waitForSelector('#custom-import-file',{timeout:30000});await page.waitForFunction(()=>!document.querySelector('#custom-import-file').disabled);const upload=await page.$('#custom-import-file');await upload.uploadFile(csvPath);await page.$$eval('button',nodes=>nodes.find(n=>n.textContent.trim()==='Preview and check')?.click());await page.waitForFunction(()=>document.querySelector('.preview h3')?.textContent.trim()==='Ready to import',{timeout:30000});
  const imported=page.waitForResponse(r=>r.url().includes('/form-imports/'+formName+'/commit')&&r.request().method()==='POST',{timeout:30000});await page.click('.preview button.mat-flat-button');check(kind+' record custom-form CSV imports through preview and save',(await imported).status()===200);await page.waitForSelector('.success-message');fs.unlinkSync(csvPath);
 }
 const listing=await api('/savingsaccounts?limit=100');const accounts=listing.pageItems||listing;let account,transaction;
 for(const candidate of accounts.filter(a=>a.clientId&&a.status?.active)) {
  const details=await api('/savingsaccounts/'+candidate.id+'?associations=transactions');const found=details.transactions?.find(t=>!t.reversed);
  if(found){account=candidate;transaction=found;break;}
 }
 if(!account||!transaction)throw new Error('No active savings transaction fixture for receipt validation');
 const accountRoute='http://127.0.0.1:14200/#/clients/'+account.clientId+'/savings-accounts/'+account.id;
 await page.goto(accountRoute+'/transactions/'+transaction.id+'/reciept',{waitUntil:'domcontentloaded',timeout:45000});await page.waitForSelector('mifosx-bancro-report-table mifosx-pagination',{timeout:30000});check('Savings receipt renders a native paged Bancro table',await page.$$eval('mifosx-bancro-report-table tr.mat-row',rows=>rows.length>0));
 check('Receipt exports are available without a Pentaho iframe',await page.$$eval('mifosx-bancro-report-table button',nodes=>nodes.some(n=>n.textContent.includes('Export CSV'))&&nodes.some(n=>n.textContent.includes('Export PDF')))&&!await page.$('iframe'));
 await page.goto(accountRoute+'/joint-withdrawals',{waitUntil:'domcontentloaded',timeout:45000});await page.waitForSelector('#joint-title',{timeout:30000});check('Bank joint-withdrawal workspace renders inside the account',true);
 check('Joint workspace explains both approvals and both documents',await page.$eval('.bc-lead',el=>el.textContent.includes('Two signatories')&&el.textContent.includes('Two evidence documents')));
 await page.goto('http://127.0.0.1:14200/#/system/data-tables/create',{waitUntil:'domcontentloaded',timeout:45000});await page.waitForSelector('input[formcontrolname="datatableName"]',{timeout:30000});
 await page.$$eval('button',nodes=>nodes.find(n=>n.textContent.trim()==='Add field')?.click());await page.waitForSelector('mat-dialog-container');await page.$$eval('mat-dialog-container button',nodes=>nodes.find(n=>n.textContent.trim()==='Cancel')?.click());await page.waitForSelector('mat-dialog-container',{hidden:true});check('Cancelling a new form field does not crash the form builder',!!await page.$('input[formcontrolname="datatableName"]'));

 const builderName='UI_Builder_'+suffix;
 await page.type('input[formcontrolname="datatableName"]',builderName);await page.click('mat-select[formcontrolname="apptableName"]');await page.waitForSelector('.mat-option');await page.$$eval('.mat-option',nodes=>nodes.find(n=>n.textContent.trim()==='Staff member')?.click());await page.waitForSelector('.mat-select-panel',{hidden:true});
 await page.$$eval('button',nodes=>nodes.find(n=>n.textContent.trim()==='Add field')?.click());await page.waitForSelector('mat-dialog-container input[formcontrolname="name"]');await page.type('mat-dialog-container input[formcontrolname="name"]','id');await page.click('mat-dialog-container mat-select[formcontrolname="type"]');await page.waitForSelector('.mat-option');await page.$$eval('.mat-option',nodes=>nodes.find(n=>n.textContent.trim()==='Boolean')?.click());await page.waitForSelector('.mat-select-panel',{hidden:true});
 check('Form builder rejects reserved field names before closing the dialog',await page.$eval('mat-dialog-container button.mat-raised-button',el=>el.disabled));const nameInput=await page.$('mat-dialog-container input[formcontrolname="name"]');await nameInput.click({clickCount:3});await nameInput.press('Backspace');await nameInput.type('Consent');await page.$$eval('mat-dialog-container button',nodes=>nodes.find(n=>n.textContent.trim()==='Save field')?.click());await page.waitForSelector('mat-dialog-container',{hidden:true});
 const createdForm=page.waitForResponse(r=>new URL(r.url()).pathname.endsWith('/datatables')&&r.request().method()==='POST',{timeout:30000});await page.$$eval('button',nodes=>nodes.find(n=>n.textContent.trim()==='Create form')?.click());const builderResult=await createdForm;check('Custom form builder creates a real registered staff form',builderResult.status()===200,'HTTP '+builderResult.status()+(builderResult.status()!==200?' '+JSON.stringify(await builderResult.json()).slice(0,600):''));
 for(const slug of ['loan-products','saving-products','fixed-deposit-products','recurring-deposit-products','share-products']) {
  await page.setViewport({width:1440,height:1000});await page.goto('http://127.0.0.1:14200/#/products/'+slug+'/create',{waitUntil:'domcontentloaded',timeout:45000});await page.waitForSelector('.product-guide h1',{timeout:30000});check(slug+' creation renders guided sections',await page.$$eval('.mat-step-header',nodes=>nodes.length>=4));
  await page.setViewport({width:390,height:844});await page.waitForSelector('mat-stepper.mat-stepper-vertical',{timeout:15000});check(slug+' creation switches to accessible vertical steps on mobile',await page.$eval('.product-guide',el=>el.getBoundingClientRect().width<=window.innerWidth));
 }
 await page.setViewport({width:1440,height:1000});

 await page.goto('http://127.0.0.1:14200/#/activity-trail',{waitUntil:'domcontentloaded',timeout:45000});
 await page.waitForSelector('.activity-row',{timeout:30000});
 check('Current Activity Trail renders real events inside the application shell',!!await page.$('#mifosx-shell-container .activity-page'));
 await page.waitForSelector('mifosx-sidenav a[href$="/activity-trail"]',{timeout:10000}).catch(()=>null);
 check('Current Activity Trail is discoverable in the application menu',await page.$$eval('a',nodes=>nodes.some(n=>n.getAttribute('href')?.endsWith('/activity-trail'))));
 check('Current Activity Trail displays readable status and separators',await page.$$eval('.activity-row .status',nodes=>nodes.every(n=>n.textContent.trim().length>0))&&!await page.$eval('.activity-page',el=>el.textContent.includes('\ufffd')));
 for(const name of ['Active Loans - Details','Aging Detail','Portfolio at Risk by Branch','Client Listing','Activity Trail']){
  await page.goto('http://127.0.0.1:14200/#/reports/run/'+encodeURIComponent(name),{waitUntil:'domcontentloaded',timeout:45000});await page.waitForSelector('#runreport',{timeout:30000});
  check(name+' exposes its report filters',await page.$$eval('form mat-form-field',nodes=>nodes.length>1));
  for(const input of await page.$$('form input[matinput]')){await input.type('12/01/2026');await input.press('Tab');}
  // Choose a real option in each required dropdown, including dependent filters.
  for(const select of await page.$$('form mat-select')){
   await page.waitForSelector('.input mat-progress-bar',{hidden:true,timeout:20000});
   if(await select.$('.mat-select-value-text'))continue;
   console.log('Selecting report filter: '+await select.evaluate(el=>el.getAttribute('formcontrolname')||'decimal places'));
   await select.click();await page.waitForSelector('.mat-option',{timeout:15000});await page.$$eval('.mat-option',nodes=>nodes.find(n=>!n.classList.contains('mat-option-disabled'))?.click());await page.waitForSelector('.mat-select-panel',{hidden:true});
  }
  await page.waitForFunction(()=>!document.querySelector('#runreport')?.disabled,{timeout:15000});
  const response=page.waitForResponse(r=>r.url().includes('/runreports/'+encodeURIComponent(name))&&r.request().method()==='GET'&&!r.url().includes('parameterType'),{timeout:45000});await page.click('#runreport');const result=await response;
  check(name+' runs from the browser without injection rejection or a hanging request',result.status()===200,'HTTP '+result.status());await page.waitForSelector('mifosx-bancro-report-table',{timeout:30000});
  check(name+' uses the Bancro table and export controls',await page.$$eval('mifosx-bancro-report-table button',nodes=>nodes.some(n=>n.textContent.includes('Export CSV'))&&nodes.some(n=>n.textContent.includes('Export PDF')))&&!await page.$('mifosx-pentaho'));
  if(name==='Client Listing')check('A populated report enables full CSV export',await page.$$eval('mifosx-bancro-report-table button',nodes=>nodes.some(n=>n.textContent.includes('Export CSV')&&!n.disabled)));
 }
 // Exercise ordinary-user QR enrollment without logging or persisting the setup key or recovery codes.
 let testPassword;do{testPassword=crypto.randomBytes(20).toString('base64url')+'Aa1!';}while(/(.)\1/.test(testPassword));const username='uimfa'+suffix;
 await api('/users',{username,firstname:'UI',lastname:'Authenticator Test',password:testPassword,repeatPassword:testPassword,officeId:1,roles:[1],sendPasswordToEmail:false,passwordNeverExpires:true});
 await page.evaluate(()=>{localStorage.clear();sessionStorage.clear();});await page.goto('http://127.0.0.1:14200/#/login',{waitUntil:'domcontentloaded',timeout:45000});await page.reload({waitUntil:'domcontentloaded'});await page.waitForSelector('input[formcontrolname="username"]',{timeout:30000});await page.type('input[formcontrolname="username"]',username);await page.type('input[formcontrolname="password"]',testPassword);await page.click('#login-form button.login-button');
 await page.waitForSelector('.mfa-setup-intro button',{timeout:30000});check('Ordinary user is offered first-time authenticator setup',true);await page.click('.mfa-setup-intro button');await page.waitForSelector('.mfa-qr-frame img',{timeout:30000});check('Authenticator setup renders a local QR image',await page.$eval('.mfa-qr-frame img',el=>el.src.startsWith('data:image/')));
 await page.$$eval('.mfa-text-button',nodes=>nodes.find(n=>n.textContent.includes('Cannot scan'))?.click());await page.waitForSelector('#mfa-secret');const secret=await page.$eval('#mfa-secret',el=>el.value);await page.type('#mfa-code',totp(secret));await page.click('.mfa-code-form button[type="submit"]');await page.waitForSelector('.mfa-recovery-grid code',{timeout:30000});check('Valid authenticator code reaches recovery-code acknowledgement',await page.$$eval('.mfa-recovery-grid code',nodes=>nodes.length)>0);
 check('Recovery acknowledgement is required before continuing',await page.$eval('.mfa-recovery button.mfa-primary',el=>el.disabled));await page.click('.mfa-save-confirm input');await page.click('.mfa-recovery button.mfa-primary');await page.waitForFunction(()=>!document.querySelector('.mfa-card'),{timeout:30000});check('Authenticator onboarding completes without email',!page.url().includes('/login'));
 check('No uncaught application errors during login and imports',errors.length===0,errors.slice(0,3).join('; '));
 }catch(e){check('Browser workflow completed',false,String(e.message).replaceAll(password,'[redacted]'));}
 finally{fs.writeFileSync(path.join(runtime,'ui-checks.json'),JSON.stringify({checks,failures,source:'local browser, isolated MySQL tenant'},null,2));if(browser){const child=browser.process();browser.disconnect();if(child&&!child.killed)child.kill();}process.exitCode=failures.length?1:0;setTimeout(()=>process.exit(process.exitCode),500);}
})();
