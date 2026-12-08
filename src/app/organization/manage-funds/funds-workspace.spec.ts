import { fakeAsync, tick } from '@angular/core/testing';
import { BehaviorSubject, Subject, of } from 'rxjs';
import { ManageFundsComponent } from './manage-funds.component';
import { CreateFundComponent } from './create-fund/create-fund.component';
import { EditFundComponent } from './edit-fund/edit-fund.component';
import { ViewFundComponent } from './view-fund/view-fund.component';
import { FundsWorkspaceDirective } from './funds-workspace.directive';

describe('Funds workspace behavior', () => {
  let c: FundsWorkspaceDirective;
  let service: any;
  let router: any;
  let dialog: any;
  let result: Subject<any>;
  let close: Subject<any>;
  let grants: string[];
  let route: BehaviorSubject<any>;
  let wizard: any;
  const record = { id: 5, name: 'Local fund', externalId: 'REF-5' };
  beforeEach(() => {
    result = new Subject();
    close = new Subject();
    grants = ['ALL_FUNCTIONS'];
    service = {
      getFunds: jasmine.createSpy().and.returnValue(of([record])),
      getFund: jasmine.createSpy().and.returnValue(of(record)),
      createFund: jasmine.createSpy().and.returnValue(result),
      editFund: jasmine.createSpy().and.returnValue(result),
    };
    router = { navigate: jasmine.createSpy() };
    dialog = { open: jasmine.createSpy().and.returnValue({ afterClosed: () => close, close: jasmine.createSpy() }) };
    route = new BehaviorSubject({ funds: [record], fundData: record });
    wizard = { showManageFunds: true };
  });
  afterEach(() => c?.ngOnDestroy());
  function setup(mode: string = 'edit') {
    const args: [any, any, any, any, any, any] = [
      { data: route, snapshot: { params: { id: 5 } } },
      service,
      router,
      dialog,
      { getCredentials: () => ({ permissions: grants }) },
      wizard,
    ];
    c =
      mode === 'list'
        ? new ManageFundsComponent(...args)
        : mode === 'create'
        ? new CreateFundComponent(...args)
        : mode === 'view'
        ? new ViewFundComponent(...args)
        : new EditFundComponent(...args);
    c.ngOnInit();
  }
  function draft() {
    setup();
    c.name = 'Revised fund';
  }
  it('copies resolved records without modifying shared route data', () => {
    draft();
    expect(record.name).toBe('Local fund');
    expect(c.record).not.toBe(record);
  });
  it('starts a blank create form with required name validation', () => {
    setup('create');
    expect(c.valid).toBe(false);
    expect(c.loaded).toBe(true);
  });
  it('rejects blank and oversized values', () => {
    setup('create');
    c.name = '   ';
    expect(c.valid).toBe(false);
    c.name = 'a'.repeat(101);
    expect(c.valid).toBe(false);
    c.name = 'Valid';
    c.externalId = 'a'.repeat(101);
    expect(c.valid).toBe(false);
  });
  it('trims create values and permits an omitted external reference', () => {
    setup('create');
    c.name = '  Fund  ';
    expect(c.payload()).toEqual({ name: 'Fund', externalId: '' });
    expect(c.valid).toBe(true);
  });
  it('sends only changed fields and supports clearing an external reference', () => {
    setup();
    c.externalId = '';
    expect(c.payload()).toEqual({ externalId: '' });
  });
  it('does not submit an unchanged draft', () => {
    setup();
    c.review(null);
    expect(dialog.open).not.toHaveBeenCalled();
  });
  it('enforces the exact create permission', () => {
    grants = ['UPDATE_FUND'];
    setup('create');
    c.name = 'Fund';
    c.review(null);
    expect(dialog.open).not.toHaveBeenCalled();
  });
  it('enforces the exact update permission', () => {
    grants = ['CREATE_FUND'];
    draft();
    c.review(null);
    expect(dialog.open).not.toHaveBeenCalled();
  });
  it('rechecks permission after review', () => {
    draft();
    c.review(null);
    grants = [];
    close.next(true);
    expect(service.editFund).not.toHaveBeenCalled();
  });
  it('rejects a draft changed while review is open', () => {
    draft();
    c.review(null);
    c.externalId = 'Other';
    close.next(true);
    expect(service.editFund).not.toHaveBeenCalled();
  });
  it('rejects a changed record identity after review', () => {
    draft();
    c.review(null);
    c.record.id = 7;
    close.next(true);
    expect(service.editFund).not.toHaveBeenCalled();
  });
  it('keeps edits without saving on review Cancel', () => {
    draft();
    c.review(null);
    close.next(false);
    expect(c.name).toBe('Revised fund');
    expect(service.editFund).not.toHaveBeenCalled();
  });
  it('sends a single reviewed update and locks repeated submission', () => {
    draft();
    c.review(null);
    c.review(null);
    expect(dialog.open).toHaveBeenCalledTimes(1);
    close.next(true);
    c.review(null);
    expect(service.editFund).toHaveBeenCalledWith('5', { name: 'Revised fund' });
    expect(service.editFund).toHaveBeenCalledTimes(1);
    expect(c.pending).toBe(true);
  });
  it('navigates to resolved saved details after a successful create', () => {
    setup('create');
    c.name = 'New fund';
    c.review(null);
    close.next(true);
    result.next({ resourceId: 8 });
    result.complete();
    expect(router.navigate).toHaveBeenCalledWith(['/organization/manage-funds', 8]);
    expect(c.pending).toBe(false);
  });
  it('retains a queued approval without claiming the fund was saved', () => {
    draft();
    c.review(null);
    close.next(true);
    result.next({ commandId: 7 });
    result.complete();
    expect(c.notice).toContain('approval');
    expect(router.navigate).not.toHaveBeenCalled();
    expect(c.locked).toBe(true);
  });
  it('marks an ambiguous success as unconfirmed', () => {
    draft();
    c.review(null);
    close.next(true);
    result.next({});
    result.complete();
    expect(c.uncertain).toBe(true);
    expect(router.navigate).not.toHaveBeenCalled();
  });
  it('retains a rejected draft for correction', () => {
    draft();
    c.review(null);
    close.next(true);
    result.error({ status: 400 });
    expect(c.uncertain).toBe(false);
    expect(c.name).toBe('Revised fund');
    expect(c.pending).toBe(false);
  });
  it('blocks retry following a network failure', () => {
    draft();
    c.review(null);
    close.next(true);
    result.error({ status: 0 });
    c.review(null);
    expect(c.uncertain).toBe(true);
    expect(service.editFund).toHaveBeenCalledTimes(1);
  });
  it('times out with an unconfirmed result rather than resubmitting', fakeAsync(() => {
    draft();
    c.review(null);
    close.next(true);
    tick(30001);
    expect(c.pending).toBe(false);
    expect(c.uncertain).toBe(true);
  }));
  it('refreshes saved values after an uncertain result', () => {
    draft();
    c.uncertain = true;
    c.refresh();
    expect(service.getFund).toHaveBeenCalledWith('5');
    expect(c.name).toBe('Local fund');
    expect(c.uncertain).toBe(false);
  });
  it('does not overwrite an unsaved edit on refresh', () => {
    draft();
    c.refresh();
    expect(service.getFund).not.toHaveBeenCalled();
  });
  it('does not navigate away while save is pending', () => {
    draft();
    c.review(null);
    close.next(true);
    c.cancel();
    c.back();
    expect(router.navigate).not.toHaveBeenCalled();
  });
  it('cancels edit back to its details without saving', () => {
    draft();
    c.cancel();
    expect(router.navigate).toHaveBeenCalledWith(['/organization/manage-funds', 5]);
    expect(service.editFund).not.toHaveBeenCalled();
  });
  it('filters case-insensitively by reference and resets pagination', () => {
    setup('list');
    c.page = 3;
    c.query = ' ref-5 ';
    c.filter();
    expect(c.filtered.length).toBe(1);
    expect(c.page).toBe(0);
  });
  it('paginates and sorts without rearranging resolver data', () => {
    setup('list');
    const rows = Array.from({ length: 26 }, (_, i) => ({ id: i + 1, name: String(100 + i) }));
    c.acceptRows(rows);
    c.descending = true;
    c.page = 1;
    expect(c.visibleRows.length).toBe(10);
    expect(c.visibleRows[0].name).toBe('115');
    expect(rows[0].name).toBe('100');
    expect(c.totalPages).toBe(3);
  });
  it('handles empty search results', () => {
    setup('list');
    c.query = 'absent';
    expect(c.visibleRows).toEqual([]);
    expect(c.totalPages).toBe(1);
  });
  it('rejects malformed records', () => {
    setup('view');
    c.acceptRecord({});
    expect(c.loaded).toBe(false);
  });
  it('rejects malformed directory data', () => {
    setup('list');
    c.acceptRows([{ name: 'No id' }]);
    expect(c.loaded).toBe(false);
  });
  it('continues guided setup without a missing DOM popover target', () => {
    setup('list');
    c.guideStep(true);
    expect(wizard.showManageFunds).toBe(false);
    expect(wizard.showManageReports).toBe(true);
    expect(router.navigate).toHaveBeenCalledWith(['/system']);
  });
  it('returns to organization from guided setup', () => {
    setup('list');
    c.guideStep(false);
    expect(router.navigate).toHaveBeenCalledWith(['/organization']);
  });
  it('unsubscribes pending saves on teardown', () => {
    draft();
    c.review(null);
    close.next(true);
    c.ngOnDestroy();
    result.next({ resourceId: 5 });
    expect(router.navigate).not.toHaveBeenCalled();
  });
});
