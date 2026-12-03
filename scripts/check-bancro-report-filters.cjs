const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const assert = require('node:assert/strict');
const ts = require('typescript');
const rx = require('rxjs');
const operators = require('rxjs/operators');

class Control {
  constructor(value, validators = []) { this.value = value; this.validators = validators; this.valueChanges = new rx.Subject(); }
  setValue(value) { this.value = value; this.valueChanges.next(value); }
  patchValue(value) { this.setValue(value); }
  reset(value) { this.setValue(value); }
}
class Group {
  constructor(controls) { this.controls = controls; }
  addControl(name, control) { this.controls[name] = control; }
  get(name) { return this.controls[name]; }
  get invalid() { return Object.values(this.controls).some(c => c.validators.length && (c.value === '' || c.value == null)); }
  markAllAsTouched() {}
}
class Params {
  constructor(values = {}) { this.values = values; }
  set(name, value) { return new Params({...this.values, [name]: value}); }
}
function load(relative, globals = {}) {
  const filename = path.resolve(__dirname, '../src/app', relative);
  const js = ts.transpileModule(fs.readFileSync(filename, 'utf8'), {compilerOptions: {
    module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2020, experimentalDecorators: true
  }}).outputText;
  const exports = {};
  vm.runInNewContext(js, { exports, setTimeout, clearTimeout, ...globals, require(name) {
    if (name === '@angular/core') return {Component: () => c => c, Injectable: () => c => c, ViewChild: () => () => {}};
    if (name === '@angular/forms') return {UntypedFormGroup: Group, UntypedFormControl: Control, Validators: {required: () => {}}};
    if (name === '@angular/common/http') return {HttpParams: Params};
    if (name === 'rxjs') return rx;
    if (name === 'rxjs/operators') return operators;
    if (name === 'tslib') return require('tslib');
    return {};
  }}, {filename});
  return exports;
}

const {RunReportComponent} = load('reports/run-report/run-report.component.ts');
const parameter = (name, variable, parent = '') => ({name, variable, inputName: `R_${variable}`,
  parentParameterName: parent, displayType: 'select', label: name, childParameters: [], selectOptions: []});
const parameters = [parameter('Office', 'branch'), parameter('Officer', 'officer', 'Office'), parameter('Product', 'product', 'Officer')];
const calls = [];
const pendingOfficer = new rx.Subject();
const service = {getSelectOptions(name, dependencies) {
  calls.push([name, dependencies]);
  if (name === 'Office') return rx.of([{id: 7, name: 'Branch A'}]);
  if (name === 'Officer' && dependencies.R_branch === 8) return pendingOfficer;
  return rx.of([{id: 0, name: 'Default'}]);
}};
const route = {snapshot: {params: {name: 'Aging Detail'}}, queryParams: rx.of({type: 'Bancro', id: 1}),
  data: rx.of({reportParameters: parameters, configurations: {globalConfiguration: []}})};
const component = new RunReportComponent(route, service, {}, {}, {});
component.createRunReportForm();
assert.equal(component.reportForm.get('Office').value.id, 7);
assert.equal(component.reportForm.get('Officer').value.id, 0);
assert.equal(component.reportForm.get('Product').value.id, 0);
assert.deepEqual(JSON.parse(JSON.stringify(calls[1])), ['Officer', {R_branch: 7}]);
assert.deepEqual(JSON.parse(JSON.stringify(calls[2])), ['Product', {R_officer: 0}]);
assert.equal(component.loadingParameters, 0);
component.reportForm.get('Office').setValue({id: 8});
assert.equal(component.reportForm.get('Officer').value, '');
assert.equal(component.reportForm.get('Product').value, '');
assert.equal(component.reportForm.invalid, true);
assert.equal(component.loadingParameters, 1);
component.reportForm.get('Office').setValue({id: 7});
pendingOfficer.next([{id: 99, name: 'Stale officer'}]);
assert.equal(component.reportForm.get('Officer').value.id, 0);
assert.equal(component.loadingParameters, 0);
component.ngOnDestroy();
console.log('PASS: synchronous defaults, chained filters, zero IDs, required children and stale-response cancellation');

const {ReportsService} = load('reports/reports.service.ts');
const requests = [];
const reports = new ReportsService({get(...args) { requests.push(args); return rx.of({data: []}); }});
reports.getSelectOptions('Officer / name', {R_branch: '7&other=9'});
assert.equal(requests[0][0], '/runreports/Officer%20%2F%20name');
assert.equal(requests[0][1].params.values.R_branch, '7&other=9');
reports.exportReport('Statement / Account', {R_account: 'SAV1', paged: true, offset: 500, limit: 100, exportS3: true}, 'csv');
assert.equal(requests[1][0], '/runreports/Statement%20%2F%20Account');
assert.deepEqual(JSON.parse(JSON.stringify(requests[1][1].params.values)), {R_account: 'SAV1', exportCSV: 'true'});
assert.equal(requests[1][1].responseType, 'blob');
console.log('PASS: encoded report names, bound dropdown dependencies and full-result export parameters');

let auditBlob;
const {AuditTrailsComponent} = load('system/audit-trails/audit-trails.component.ts', {
  Blob, URL: {createObjectURL(blob) {auditBlob = blob; return 'blob:audit';}, revokeObjectURL() {}},
  document: {body: {appendChild() {}, removeChild() {}}, createElement() {return {setAttribute() {}, click() {}};}}
});
const auditCalls = [];
const auditService = {getAuditTrails(filters, order, direction, offset, limit) {
  auditCalls.push({filters, offset, limit});
  const count = offset === 0 ? 100 : 1;
  return rx.of({totalFilteredRecords: 101, pageItems: Array.from({length: count}, (_, i) => ({
    id: offset + i, resourceId: 0, processingResult: 'Processed', maker: 'name,"quoted"\nline'
  }))});
}};
const audit = new AuditTrailsComponent({data: rx.of({auditTrailSearchTemplate: {statuses: [{id: 1, processingResult: 'Processed'}]}})},
  auditService, {formatDate: value => value}, {dateFormat: 'yyyy-MM-dd', language: {code: 'en'}});
audit.sort = {active: '', direction: ''};
audit.filterAuditTrailsBy = [{type: 'makerDateTimeFrom', value: '2026-11-10'}];
audit.downloadCSV();
assert.equal(audit.auditTrailSearchTemplateData.processingResults[0].processingResult, 'Processed');
assert.deepEqual(auditCalls.map(call => [call.offset, call.limit]), [[0, 100], [100, 100]]);
assert.equal(auditCalls[1].filters[0].value, '2026-11-10');
assert.equal(audit.exporting, false);
auditBlob.text().then(csv => {
  assert.match(csv, /"100","0","Processed"/);
  assert.match(csv, /"name,""quoted""\nline"/);
  audit.systemService = {getAuditTrails: () => rx.throwError(() => new Error('offline'))};
  audit.downloadCSV();
  assert.equal(audit.exporting, false);
  assert.match(audit.exportError, /Unable to export/);
  audit.ngOnDestroy();
  console.log('PASS: audit status options, all-page CSV, preserved date filters, escaping, zero IDs and failure recovery');
}).catch(error => { console.error(error); process.exitCode = 1; });
