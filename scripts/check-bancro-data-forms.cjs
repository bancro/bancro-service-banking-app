const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),ts=require('typescript');
const rx=require('rxjs'),operators=require('rxjs/operators');let count=0;
const test=(name,fn)=>{fn();count++;console.log('PASS: '+name);};
const core={ChangeDetectionStrategy:{Eager:0},Component:()=>c=>c,Injectable:()=>c=>c,Input:()=>()=>{},ViewChild:()=>()=>{},Inject:()=>()=>{}};
const cache={};
function load(file,modules={},extra={}){file=path.resolve(file);if(cache[file]&&!Object.keys(modules).length)return cache[file];const context={exports:{},console,setTimeout,clearTimeout,crypto:require('node:crypto').webcrypto,FormData,URL,...extra,require:k=>{
 if(modules[k])return modules[k];if(k==='@angular/core')return core;if(k==='rxjs')return rx;if(k==='rxjs/operators')return operators;
 if(k==='@angular/common/http')return {HttpRequest:class{constructor(method,url,body){Object.assign(this,{method,url,body,urlWithParams:url,params:{get:()=>null}});}},HttpParams:class{set(){return this;}}};
 if(k.includes('settings.service'))return {};if(k==='./dates')return {Dates:{DEFAULT_DATEFORMAT:'yyyy-MM-dd',DEFAULT_DATETIMEFORMAT:'yyyy-MM-dd HH:mm:ss'}};
 if(k.startsWith('app/'))return load('src/'+k+'.ts');if(k.startsWith('.'))return load(path.resolve(path.dirname(file),k+'.ts'));return {};
 }};vm.runInNewContext(ts.transpileModule(fs.readFileSync(file,'utf8'),{compilerOptions:{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2020,experimentalDecorators:true}}).outputText,context);cache[file]=context.exports;return context.exports;}
const {Datatables}=load('src/app/core/utils/datatables.ts');let lastDateFormat;const dates={formatDate:(v,f)=>{lastDateFormat=f;return f==='yyyy-MM-dd'?'2026-12-03':'2026-12-03 10:20:30';},parseDate:v=>v,parseDatetime:v=>v};const utility=new Datatables(dates,{});
const cols=[{columnName:'Amount',columnDisplayType:'DECIMAL',isColumnNullable:true},{columnName:'Consent',columnDisplayType:'BOOLEAN',isColumnNullable:false}];
test('Manual entry preserves false and zero',()=>{const p=utility.serializeFormValues(cols,{Amount:0,Consent:false},{});assert.equal(p.Amount,'0');assert.equal(p.Consent,false);});
test('Optional blank numbers remain null',()=>assert.equal(utility.serializeFormValues(cols,{Amount:'',Consent:false},{}).Amount,null));
test('High precision numbers remain strings',()=>assert.equal(utility.buildPayload([cols[0]],{Amount:'123456789012345.1234'},'yyyy-MM-dd',{}).Amount,'123456789012345.1234'));
test('Date and date-time use separate format keys',()=>{const p=utility.serializeFormValues([{columnName:'Day',columnDisplayType:'DATE'},{columnName:'Moment',columnDisplayType:'DATETIME'}],{Day:'x',Moment:'y'},{});assert.equal(p.dateFormat,'yyyy-MM-dd');assert.equal(p.dateTimeFormat,'yyyy-MM-dd HH:mm:ss');});
test('Required boolean offers valid Yes and No choices',()=>{const fields=utility.getFormfields(cols,[],{});assert.equal(fields[1].controlType,'select');assert.equal(fields[1].options.data[1].id,false);assert.equal(fields[1].required,true);});
test('Text and time produce usable controls',()=>{const fields=utility.getFormfields([{columnName:'Note',columnDisplayType:'TEXT'},{columnName:'Time',columnDisplayType:'TIME'}],[],{});assert.equal(fields[0].controlType,'textarea');assert.equal(fields[1].type,'time');});
test('Editing false and zero does not blank them',()=>{assert.equal(utility.valueForForm(cols[1],0),false);assert.equal(utility.valueForForm(cols[0],0),0);});
test('Unsafe links cannot be opened as URLs',()=>{assert.equal(utility.isValidUrl('javascript:alert(1)'),false);assert.equal(utility.isValidUrl('https://example.test'),true);});
let closed=0;const form={valid:true,markAllAsTouched(){},getRawValue:()=>({Amount:'12'}),get:()=>null};const ref={updateSize(){},close(){closed++;}};
const {FormDialogComponent}=load('src/app/shared/form-dialog/form-dialog.component.ts');
test('Save failure preserves form and leaves dialog open',()=>{const c=new FormDialogComponent(ref,{onSubmit:()=>rx.throwError({status:400,error:{message:'Correct the value'}})},{});c.form=form;c.submit();assert.equal(closed,0);assert.match(c.error,/Bancro \/ Edit details.*Correct the value.*Your entries are retained/);assert.equal(c.uncertain,false);assert.equal(c.saving,false);});
test('Repeated save clicks wait for the pending request',()=>{const pending=new rx.Subject();let calls=0;const c=new FormDialogComponent(ref,{onSubmit:()=>{calls++;return pending;}},{});c.form=form;c.submit();c.submit();assert.equal(calls,1);pending.next({resourceId:10});pending.complete();assert.equal(closed,1);});
let requests=[];let result=rx.of({});const http={skipErrorHandler(){return this;},get:()=>rx.of([]),post:(url,body)=>{requests.push({url,body});return result;}};
const {FormImportComponent}=load('src/app/data-import/form-import/form-import.component.ts');const c=new FormImportComponent(http,{});c.table='A form';c.file=new Blob(['data']);c.preview={valid:true,schemaVersion:'v1'};c.key='stable-retry-key';
test('Update import requires explicit confirmation',()=>{c.mode='UPDATE';c.save();assert.equal(requests.length,0);});
test('Failed import preserves preview and retry key',()=>{c.mode='CREATE';result=rx.throwError({status:400,error:{message:'Retry safely'}});c.save();c.save();assert.equal(requests.length,2);assert.ok(requests[0].url.includes('A%20form'));assert.equal(requests[0].body.get('idempotencyKey'),requests[1].body.get('idempotencyKey'));assert.match(c.error,/Operations \/ Form import.*Retry safely.*selected file is retained/);assert.equal(c.preview.valid,true);});

const {ViewBulkImportComponent}=load('src/app/organization/bulk-import/view-bulk-import/view-bulk-import.component.ts',{
 '@angular/material/table':{MatTableDataSource:class{constructor(data){this.data=data;}}},
 '@angular/forms':{Validators:{required:()=>null}}
});
function bulkFixture(selection='Person') {
 let values={officeId:'',staffId:'',legalForm:selection};let callCount=0,lastType;let upload=rx.of(12);
 const form={get value(){return values;},get invalid(){return !values.legalForm;},markAllAsTouched(){},get:name=>({get value(){return values[name];},setValue:v=>values[name]=v,valueChanges:rx.EMPTY})};
 const service={getImports:()=>rx.of([]),uploadImportDocument:(file,url,type)=>{callCount++;lastType=type;return upload;}};
 const route={snapshot:{params:{'import-name':'Clients'},queryParamMap:{get:()=>selection}},data:rx.of({offices:[],imports:[]})};
 const component=new ViewBulkImportComponent(route,{group:()=>form},service);component.ngOnInit();component.template={name:'misleading-entity.xlsx',size:100};
 return {component,get calls(){return callCount;},get type(){return lastType;},setUpload:v=>upload=v};
}
test('Customer imports use the selected type, never the filename',()=>{const f=bulkFixture('Person');f.component.uploadTemplate();assert.equal(f.type,'CLIENTS_PERSON');assert.equal(f.calls,1);});
test('Entity customer import remains explicit',()=>{const f=bulkFixture('Entity');f.component.uploadTemplate();assert.equal(f.type,'CLIENTS_ENTITY');});
test('Customer type is required before import',()=>{const f=bulkFixture('');f.component.uploadTemplate();assert.equal(f.calls,0);assert.ok(f.component.error.includes('Person or Entity'));});
test('Native import submission prevents duplicate clicks',()=>{const f=bulkFixture('Person'),pending=new rx.Subject();f.setUpload(pending);f.component.uploadTemplate();f.component.uploadTemplate();assert.equal(f.calls,1);pending.complete();});
test('Native import failures retain the chosen file',()=>{const f=bulkFixture('Person');f.setUpload(rx.throwError({status:500}));f.component.uploadTemplate();assert.equal(f.component.template.name,'misleading-entity.xlsx');assert.equal(f.component.busy,false);assert.ok(f.component.error.includes('could not be confirmed'));});

for(const [module,label,exportName] of [['savings','Savings','SavingsTransactionRecieptResolver'],['loans','Loan','LoansTransactionRecieptResolver']]){
 test(label+' receipt uses the native table report and transaction filter',()=>{
  const Resolver=load('src/app/'+module+'/common-resolvers/'+module+'-transaction-reciept.resolver.ts')[exportName];
  let result;new Resolver({},{}).resolve({paramMap:{get:()=> '321'}}).subscribe(value=>result=value);
  assert.equal(result.report.name,label+' Transaction Receipt');assert.equal(result.formData.R_transactionid,'321');assert.equal(result.formData['output-type'],undefined);
 });
}

test('Onboarding date-time values match their declared format',()=>{const p=utility.buildPayload([{columnName:'Moment',columnDisplayType:'DATETIME'}],{Moment:'x'},'yyyy-MM-dd',{});assert.equal(lastDateFormat,p.dateTimeFormat);});
const {BancroReportTableComponent}=load('src/app/reports/run-report/bancro-table/bancro-table.component.ts');
test('Receipt decimals have a valid default precision',()=>{let format;const c=new BancroReportTableComponent({},{transform:(value,digits)=>{format=digits;return value;}});c.dataObject={};assert.equal(c.toDecimal(0),0);assert.equal(format,'1.2-2');c.dataObject.decimalChoice='invalid';c.toDecimal(1);assert.equal(format,'1.2-2');});

const {appliesToClientLegalForm}=load('src/app/core/utils/datatables.ts');
test('General customer forms safely accept missing subtype metadata',()=>{assert.equal(appliesToClientLegalForm({entitySubType:null},1),true);assert.equal(appliesToClientLegalForm({},2),true);});
test('Person and entity form choices stay attached to the correct customer type',()=>{assert.equal(appliesToClientLegalForm({entitySubType:'Person'},1),true);assert.equal(appliesToClientLegalForm({entitySubType:'Entity'},1),false);assert.equal(appliesToClientLegalForm({entitySubType:'Entity'},2),true);});
console.log('Custom data form checks passed: '+count);
