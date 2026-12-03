const fs=require('node:fs'),path=require('node:path'),puppeteer=require('puppeteer');
const crypto=require('node:crypto');
function totp(secret){const alphabet='ABCDEFGHIJKLMNOPQRSTUVWXYZ234567';let bits='';for(const c of secret)bits+=alphabet.indexOf(c).toString(2).padStart(5,'0');const key=Buffer.from(bits.match(/.{8}/g).map(b=>parseInt(b,2))),counter=Buffer.alloc(8);counter.writeBigUInt64BE(BigInt(Math.floor(Date.now()/30000)));const hash=crypto.createHmac('sha1',key).update(counter).digest(),off=hash[19]&15;return String((hash.readUInt32BE(off)&0x7fffffff)%1000000).padStart(6,'0');}
const runtime=path.resolve(process.argv[2]||'C:/workspace/bancro-test-runtime/local-stack');const password=fs.readFileSync(path.join(runtime,'credentials/admin'),'utf8').trim();const checks=[],failures=[];let browser;
function check(name,passed,detail){(passed?checks:failures).push({name,detail});console.log((passed?'PASS: ':'FAIL: ')+name+(detail?' - '+detail:''));}
(async()=>{try{
 browser=await puppeteer.launch({executablePath:'C:/Program Files/Google/Chrome/Application/chrome.exe',headless:true,pipe:true,timeout:20000,userDataDir:path.join(runtime,'ui-validation-profile'),args:['--no-sandbox','--disable-gpu','--no-first-run','--disable-extensions']});
 const page=await browser.newPage();await page.setViewport({width:1440,height:1000});const errors=[];page.on('response',r=>{if(r.url().includes('/bancro/activity'))console.log('Activity API response: '+r.status());});page.on('pageerror',e=>errors.push(String(e.message).replaceAll(password,'[redacted]')));
 await page.goto('http://127.0.0.1:14200/#/login',{waitUntil:'domcontentloaded',timeout:60000});
 await page.waitForSelector('input[formcontrolname="username"]',{timeout:45000});check('Local login screen renders',true);
 await page.type('input[formcontrolname="username"]','bancro');await page.type('input[formcontrolname="password"]',password);
 const response=page.waitForResponse(r=>r.url().includes('/authentication')&&r.request().method()==='POST',{timeout:45000});await page.click('#login-form button.login-button');const auth=await response;check('Browser authentication succeeds through local proxy',auth.status()===200,'HTTP '+auth.status());
 await page.waitForFunction(()=>!document.querySelector('input[formcontrolname="password"]'),{timeout:45000});check('Browser reaches authenticated application',!page.url().includes('/login'));
 await page.goto('http://127.0.0.1:14200/#/activity-trail',{waitUntil:'domcontentloaded',timeout:45000});
 await page.waitForSelector('.activity-row',{timeout:30000}).catch(async e=>{console.log('Activity diagnostic: '+JSON.stringify(await page.evaluate(()=>({url:location.href,error:document.querySelector('.activity-page .error')?.textContent,title:document.querySelector('h2')?.textContent,rows:document.querySelectorAll('.activity-row').length,shell:!!document.querySelector('#mifosx-shell-container'),nav:document.querySelector('mifosx-sidenav')?.textContent?.trim().slice(0,500)}))));console.log('Page errors: '+errors.join(';'));throw e;});
 check('Current Activity Trail renders real events inside the application shell',!!await page.$('#mifosx-shell-container .activity-page'));
 await page.waitForSelector('mifosx-sidenav a[href$="/activity-trail"]',{timeout:10000}).catch(()=>null);
 console.log('Navigation: '+await page.$$eval('mifosx-sidenav a',nodes=>JSON.stringify(nodes.map(n=>({href:n.getAttribute('href'),text:n.textContent.trim()})))));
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
  const response=page.waitForResponse(r=>decodeURIComponent(new URL(r.url()).pathname).endsWith('/runreports/'+name)&&r.request().method()==='GET'&&!r.url().includes('parameterType'),{timeout:45000});await page.click('#runreport');const result=await response;
  check(name+' runs from the browser without injection rejection or a hanging request',result.status()===200,'HTTP '+result.status());await page.waitForSelector('mifosx-bancro-report-table',{timeout:30000});
  check(name+' uses the Bancro table and export controls',await page.$$eval('mifosx-bancro-report-table button',nodes=>nodes.some(n=>n.textContent.includes('Export CSV'))&&nodes.some(n=>n.textContent.includes('Export PDF')))&&!await page.$('mifosx-pentaho'));
  if(name==='Client Listing')check('A populated report enables full CSV export',await page.$$eval('mifosx-bancro-report-table button',nodes=>nodes.some(n=>n.textContent.includes('Export CSV')&&!n.disabled)));
 }

 await page.goto('http://127.0.0.1:14200/#/system/audit-trails',{waitUntil:'domcontentloaded',timeout:45000});
 await page.waitForSelector('mifosx-audit-trails mat-form-field',{timeout:30000});
 const from=await page.evaluateHandle(()=>Array.from(document.querySelectorAll('mat-form-field')).find(el=>el.textContent.includes('Maker From Date'))?.querySelector('input'));
 const to=await page.evaluateHandle(()=>Array.from(document.querySelectorAll('mat-form-field')).find(el=>el.textContent.includes('Maker To Date'))?.querySelector('input'));
 const filtered=page.waitForResponse(r=>{const u=new URL(r.url());return u.pathname.endsWith('/audits')&&u.searchParams.has('makerDateTimeFrom')&&u.searchParams.has('makerDateTimeTo');},{timeout:30000});
 await from.asElement().type('12/01/2026');await from.asElement().press('Tab');await to.asElement().type('12/03/2026');await to.asElement().press('Tab');
 const result=await filtered;const audits=await result.json();check('Maker From/To filter executes with inclusive ISO dates',result.status()===200,'HTTP '+result.status());
 check('Valid maker date period returns existing audited commands',Array.isArray(audits.pageItems)&&audits.pageItems.length>0);
 }catch(e){check('Browser workflow completed',false,String(e.message).replaceAll(password,'[redacted]'));}
 finally{fs.writeFileSync(path.join(runtime,'report-ui-checks.json'),JSON.stringify({checks,failures,source:'local browser, isolated MySQL tenant'},null,2));if(browser){const child=browser.process();browser.disconnect();if(child&&!child.killed)child.kill();}process.exitCode=failures.length?1:0;setTimeout(()=>process.exit(process.exitCode),500);}
})();
