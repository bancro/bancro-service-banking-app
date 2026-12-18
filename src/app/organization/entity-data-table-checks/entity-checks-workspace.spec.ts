import { fakeAsync, tick } from '@angular/core/testing';
import { BehaviorSubject, Subject, of } from 'rxjs';
import { EntityDataTableChecksComponent } from './entity-data-table-checks.component';
import { CreateEnityDataTableChecksComponent } from './create-enity-data-table-checks/create-enity-data-table-checks.component';
import { EntityChecksWorkspaceDirective } from './entity-checks-workspace.directive';

describe('Entity check workflow', () => {
  let c: EntityChecksWorkspaceDirective;
  let service: any;
  let router: any;
  let dialog: any;
  let response: Subject<any>;
  let close: Subject<any>;
  let grants: string[];
  let data: any;
  const row = { id: 7, entity: 'm_client', datatableName: 'KYC', status: { value: 'Activate' }, systemDefined: false };
  const options = {
    entities: ['m_group', 'm_staff', 'm_loan', 'm_client', 'm_savings_account'],
    statusClient: [{ code: 300, name: 'Activate' }],
    statusLoans: [{ code: 200, name: 'Approve' }],
    statusGroup: [{ code: 100, name: 'Create' }],
    statusSavings: [{ code: 200, name: 'Approve' }],
    datatables: [
      { entity: 'm_client', dataTableName: 'KYC' },
      { entity: 'm_loan', dataTableName: 'Loan evidence' },
      { entity: 'm_savings_account', dataTableName: 'Savings evidence' },
    ],
    loanProductDatas: [{ id: 2, name: 'Loan product' }],
    savingsProductDatas: [{ id: 3, name: 'Savings product' }],
  };
  beforeEach(() => {
    response = new Subject();
    close = new Subject();
    grants = ['ALL_FUNCTIONS'];
    data = { dataTableEntity: options, entityDataTableChecks: { totalFilteredRecords: 1, pageItems: [row] } };
    service = {
      getEntityDataTableChecks: jasmine.createSpy().and.returnValue(of(data.entityDataTableChecks)),
      createEntityDataTableChecks: jasmine.createSpy().and.returnValue(response),
      deleteEntityDataTableCheck: jasmine.createSpy().and.returnValue(response),
    };
    router = { navigate: jasmine.createSpy() };
    dialog = { open: jasmine.createSpy().and.returnValue({ afterClosed: () => close, close: jasmine.createSpy() }) };
  });
  afterEach(() => c?.ngOnDestroy());
  function setup(mode: string = 'create') {
    const Type = mode === 'create' ? CreateEnityDataTableChecksComponent : EntityDataTableChecksComponent;
    c = new Type({ data: new BehaviorSubject(data) } as any, service, router, dialog, {
      getCredentials: () => ({ permissions: grants }),
    } as any);
    c.ngOnInit();
  }
  function draft() {
    setup();
    c.entity = 'm_client';
    c.changeEntity();
    c.status = 300;
    c.datatableName = 'KYC';
  }
  function send() {
    c.review(null);
    close.next(true);
  }
  it('maps entity identifiers instead of assuming template array positions', () => {
    setup();
    expect(c.entities).toEqual(['m_group', 'm_loan', 'm_client', 'm_savings_account']);
    expect(c.entityLabels.m_loan).toBe('Loan');
  });
  it('loads only statuses and tables for the selected entity', () => {
    draft();
    expect(c.statuses).toEqual(options.statusClient);
    expect(c.tables.map((x) => x.dataTableName)).toEqual(['KYC']);
  });
  it('clears stale status, table and product when changing entity', () => {
    draft();
    c.productId = 2;
    c.entity = 'm_savings_account';
    c.changeEntity();
    expect(c.status).toBe(null);
    expect(c.datatableName).toBe('');
    expect(c.productId).toBe(null);
    expect(c.valid).toBe(false);
  });
  it('accepts all-product scope and omits optional productId', () => {
    draft();
    c.entity = 'm_loan';
    c.status = 200;
    c.datatableName = 'Loan evidence';
    expect(c.valid).toBe(true);
    expect(c.payload()).toEqual({ entity: 'm_loan', status: 200, datatableName: 'Loan evidence' });
  });
  it('sends a selected product as a numeric id', () => {
    draft();
    c.entity = 'm_savings_account';
    c.status = 200;
    c.datatableName = 'Savings evidence';
    c.productId = 3;
    expect(c.valid).toBe(true);
    expect(c.payload().productId).toBe(3);
    expect(c.productLabel).toBe('Savings product');
  });
  it('rejects products from another entity', () => {
    draft();
    c.entity = 'm_savings_account';
    c.status = 200;
    c.datatableName = 'Savings evidence';
    c.productId = 2;
    expect(c.valid).toBe(false);
  });
  it('rejects unknown or cross-entity tables and statuses', () => {
    draft();
    c.datatableName = 'Loan evidence';
    expect(c.valid).toBe(false);
    c.datatableName = 'KYC';
    c.status = 200;
    expect(c.valid).toBe(false);
  });
  it('rejects product scope on a client check', () => {
    draft();
    c.productId = 2;
    expect(c.valid).toBe(false);
  });
  it('does not offer a product field for client or group', () => {
    draft();
    expect(c.hasProducts).toBe(false);
    c.entity = 'm_group';
    expect(c.hasProducts).toBe(false);
  });
  it('blocks missing options', () => {
    data.dataTableEntity = {};
    setup();
    expect(c.loaded).toBe(false);
    expect(c.valid).toBe(false);
  });
  it('requires a valid selection before review', () => {
    setup();
    c.review(null);
    expect(dialog.open).not.toHaveBeenCalled();
  });
  it('requires create permission', () => {
    draft();
    grants = ['READ_ENTITY_DATATABLE_CHECK'];
    c.review(null);
    expect(dialog.open).not.toHaveBeenCalled();
  });
  it('does not write on dismissing the review', () => {
    draft();
    c.review(null);
    close.next(undefined);
    expect(service.createEntityDataTableChecks).not.toHaveBeenCalled();
  });
  it('sends exactly the reviewed request', () => {
    draft();
    send();
    expect(service.createEntityDataTableChecks).toHaveBeenCalledWith({
      entity: 'm_client',
      status: 300,
      datatableName: 'KYC',
    });
  });
  it('rechecks permission after confirmation', () => {
    draft();
    c.review(null);
    grants = [];
    close.next(true);
    expect(service.createEntityDataTableChecks).not.toHaveBeenCalled();
  });
  it('blocks a changed draft after review', () => {
    draft();
    c.review(null);
    c.status = 100;
    close.next(true);
    expect(service.createEntityDataTableChecks).not.toHaveBeenCalled();
  });
  it('blocks duplicate reviews and submissions', () => {
    draft();
    c.review(null);
    c.review(null);
    expect(dialog.open).toHaveBeenCalledTimes(1);
    close.next(true);
    c.review(null);
    expect(service.createEntityDataTableChecks).toHaveBeenCalledTimes(1);
  });
  it('returns to the directory after a successful create', () => {
    draft();
    send();
    response.next({ resourceId: 8 });
    expect(router.navigate).toHaveBeenCalledWith(['/organization/entity-data-table-checks']);
  });
  it('does not claim an approval request is already applied', () => {
    draft();
    send();
    response.next({ commandId: 1 });
    expect(c.notice).toContain('approval');
    expect(router.navigate).not.toHaveBeenCalled();
  });
  it('locks retries when the response has no resource identifier', () => {
    draft();
    send();
    response.next({});
    expect(c.uncertain).toBe(true);
  });
  it('retains the selection after a validation rejection', () => {
    draft();
    send();
    response.error({ status: 400 });
    expect(c.uncertain).toBe(false);
    expect(c.datatableName).toBe('KYC');
    expect(c.pending).toBe(false);
  });
  it('blocks retry after a transport failure', () => {
    draft();
    send();
    response.error({ status: 0 });
    expect(c.uncertain).toBe(true);
  });
  it('blocks retry after timeout', fakeAsync(() => {
    draft();
    send();
    tick(30001);
    expect(c.uncertain).toBe(true);
    expect(c.pending).toBe(false);
  }));
  it('does not navigate while a write is pending', () => {
    draft();
    send();
    c.back();
    expect(router.navigate).not.toHaveBeenCalled();
  });
  it('discard returns without a request', () => {
    draft();
    c.back();
    expect(router.navigate).toHaveBeenCalled();
    expect(service.createEntityDataTableChecks).not.toHaveBeenCalled();
  });
  it('unsubscribes writes on destroy', () => {
    draft();
    send();
    c.ngOnDestroy();
    response.next({ resourceId: 2 });
    expect(router.navigate).not.toHaveBeenCalled();
  });
  it('retains original entity codes in resolver data', () => {
    setup('list');
    expect(row.entity).toBe('m_client');
    expect(c.rows[0]).not.toBe(row);
  });
  it('filters by display status and resets page', () => {
    setup('list');
    c.page = 3;
    c.query = ' activate ';
    c.filter();
    expect(c.filtered.length).toBe(1);
    expect(c.page).toBe(0);
  });
  it('handles empty results', () => {
    setup('list');
    c.query = 'missing';
    expect(c.visibleRows).toEqual([]);
    expect(c.totalPages).toBe(1);
  });
  it('paginates and sorts a complete directory without mutating it', () => {
    setup('list');
    const rows = Array.from({ length: 21 }, (_, i) => ({ ...row, id: i + 1, datatableName: String(100 + i) }));
    c.acceptRows({ totalFilteredRecords: 21, pageItems: rows });
    c.descending = true;
    c.page = 1;
    expect(c.visibleRows.length).toBe(10);
    expect(c.visibleRows[0].datatableName).toBe('110');
    expect(rows[0].datatableName).toBe('100');
  });
  it('rejects truncated directory responses', () => {
    setup('list');
    c.acceptRows({ totalFilteredRecords: 10, pageItems: [row] });
    expect(c.loaded).toBe(false);
  });
  it('rejects malformed directory records', () => {
    setup('list');
    c.acceptRows({ totalFilteredRecords: 1, pageItems: [{}] });
    expect(c.loaded).toBe(false);
  });
  it('does not remove system-defined checks', () => {
    setup('list');
    c.rows[0].systemDefined = true;
    c.review(null, c.rows[0]);
    expect(dialog.open).not.toHaveBeenCalled();
  });
  it('requires delete permission', () => {
    setup('list');
    grants = ['CREATE_ENTITY_DATATABLE_CHECK'];
    c.review(null, row);
    expect(dialog.open).not.toHaveBeenCalled();
  });
  it('dismisses removal without deleting anything', () => {
    setup('list');
    c.review(null, row);
    close.next(undefined);
    expect(service.deleteEntityDataTableCheck).not.toHaveBeenCalled();
  });
  it('removes only the reviewed record', () => {
    setup('list');
    c.review(null, row);
    close.next(true);
    expect(service.deleteEntityDataTableCheck).toHaveBeenCalledWith('7');
    response.next({ resourceId: 7 });
    expect(c.notice).toContain('removed');
  });
  it('blocks removal when the target changes during review', () => {
    setup('list');
    c.review(null, row);
    c.rows[0].systemDefined = true;
    close.next(true);
    expect(service.deleteEntityDataTableCheck).not.toHaveBeenCalled();
  });
  it('treats a mismatched removal identifier as unconfirmed', () => {
    setup('list');
    c.review(null, row);
    close.next(true);
    response.next({ resourceId: 99 });
    expect(c.uncertain).toBe(true);
  });
  it('refresh reads saved state and unlocks only after success', () => {
    setup('list');
    c.uncertain = true;
    c.refresh();
    expect(c.uncertain).toBe(false);
    expect(service.getEntityDataTableChecks).toHaveBeenCalled();
  });
});
