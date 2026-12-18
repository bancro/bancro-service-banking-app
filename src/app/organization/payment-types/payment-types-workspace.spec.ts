import { fakeAsync, tick } from '@angular/core/testing';
import { BehaviorSubject, Subject, of } from 'rxjs';
import { PaymentTypesComponent } from './payment-types.component';
import { CreatePaymentTypeComponent } from './create-payment-type/create-payment-type.component';
import { EditPaymentTypeComponent } from './edit-payment-type/edit-payment-type.component';
import { PaymentTypesWorkspaceDirective } from './payment-types-workspace.directive';

describe('Payment types native workflow', () => {
  let c: PaymentTypesWorkspaceDirective;
  let service: any;
  let router: any;
  let dialog: any;
  let result: Subject<any>;
  let close: Subject<any>;
  let grants: string[];
  let route: BehaviorSubject<any>;
  const row = {
    id: 5,
    name: 'Local method',
    description: 'Test description',
    position: 3,
    isCashPayment: true,
    isSystemDefined: false,
    codeName: 'LOCAL',
  };
  beforeEach(() => {
    result = new Subject();
    close = new Subject();
    grants = ['ALL_FUNCTIONS'];
    service = {
      getPaymentTypes: jasmine.createSpy().and.returnValue(of([row])),
      getPaymentType: jasmine.createSpy().and.returnValue(of(row)),
      createPaymentType: jasmine.createSpy().and.returnValue(result),
      updatePaymentType: jasmine.createSpy().and.returnValue(result),
      deletePaymentType: jasmine.createSpy().and.returnValue(result),
    };
    router = { navigate: jasmine.createSpy() };
    dialog = { open: jasmine.createSpy().and.returnValue({ afterClosed: () => close, close: jasmine.createSpy() }) };
    route = new BehaviorSubject({ paymentTypes: [row], paymentType: row });
  });
  afterEach(() => c?.ngOnDestroy());
  function setup(mode: string = 'edit') {
    const args: [any, any, any, any, any] = [
      { data: route, snapshot: { params: { id: 5 } } },
      service,
      router,
      dialog,
      { getCredentials: () => ({ permissions: grants }) },
    ];
    c =
      mode === 'list'
        ? new PaymentTypesComponent(...args)
        : mode === 'create'
        ? new CreatePaymentTypeComponent(...args)
        : new EditPaymentTypeComponent(...args);
    c.ngOnInit();
  }
  function draft() {
    setup();
    c.name = 'Revised method';
  }
  it('requires a name before creating', () => {
    setup('create');
    expect(c.valid).toBe(false);
    c.name = '  ';
    expect(c.valid).toBe(false);
  });
  it('accepts zero but rejects missing, fractional and negative positions', () => {
    draft();
    for (const position of [null, -1, 1.5, NaN, Number.MAX_SAFE_INTEGER + 1]) {
      c.position = position;
      expect(c.valid).toBe(false);
    }
    c.position = 0;
    expect(c.valid).toBe(true);
  });
  it('enforces both database text limits', () => {
    draft();
    c.name = 'a'.repeat(101);
    expect(c.valid).toBe(false);
    c.name = 'Method';
    c.description = 'a'.repeat(501);
    expect(c.valid).toBe(false);
  });
  it('sends trimmed create values with explicit false and zero', () => {
    setup('create');
    c.name = ' Method ';
    expect(c.payload()).toEqual({ name: 'Method', description: '', position: 0, isCashPayment: false });
  });
  it('preserves code and system flags by omitting them from editable payloads', () => {
    draft();
    expect(c.payload()).toEqual({ name: 'Revised method' });
  });
  it('sends optional clearing and explicit cash flag removal', () => {
    setup();
    c.description = '';
    c.isCashPayment = false;
    expect(c.payload()).toEqual({ description: '', isCashPayment: false });
  });
  it('does not mutate the resolver record while editing', () => {
    draft();
    expect(row.name).toBe('Local method');
    expect(c.record).not.toBe(row);
  });
  it('does not review unchanged data', () => {
    setup();
    c.review(null);
    expect(dialog.open).not.toHaveBeenCalled();
  });
  it('requires exact create permission', () => {
    grants = ['UPDATE_PAYMENTTYPE'];
    setup('create');
    c.name = 'Method';
    c.review(null);
    expect(dialog.open).not.toHaveBeenCalled();
  });
  it('requires exact update permission', () => {
    grants = ['CREATE_PAYMENTTYPE'];
    draft();
    c.review(null);
    expect(dialog.open).not.toHaveBeenCalled();
  });
  it('rechecks permissions after review', () => {
    draft();
    c.review(null);
    grants = [];
    close.next(true);
    expect(service.updatePaymentType).not.toHaveBeenCalled();
  });
  it('does not send a draft modified during review', () => {
    draft();
    c.review(null);
    c.position = 7;
    close.next(true);
    expect(service.updatePaymentType).not.toHaveBeenCalled();
  });
  it('does not send a changed record identity', () => {
    draft();
    c.review(null);
    c.record.id = 9;
    close.next(true);
    expect(service.updatePaymentType).not.toHaveBeenCalled();
  });
  it('retains draft and performs no request on Keep editing', () => {
    draft();
    c.review(null);
    close.next(false);
    expect(c.name).toBe('Revised method');
    expect(service.updatePaymentType).not.toHaveBeenCalled();
  });
  it('sends one reviewed update and blocks repeated clicks', () => {
    draft();
    c.review(null);
    c.review(null);
    expect(dialog.open).toHaveBeenCalledTimes(1);
    close.next(true);
    c.review(null);
    expect(service.updatePaymentType).toHaveBeenCalledWith('5', { name: 'Revised method' });
    expect(service.updatePaymentType).toHaveBeenCalledTimes(1);
  });
  it('returns to directory after accepted create for resolved readback', () => {
    setup('create');
    c.name = 'Method';
    c.review(null);
    close.next(true);
    result.next({ resourceId: 9 });
    result.complete();
    expect(router.navigate).toHaveBeenCalledWith(['/organization/payment-types']);
    expect(c.pending).toBe(false);
  });
  it('reports queued approval without claiming a saved update', () => {
    draft();
    c.review(null);
    close.next(true);
    result.next({ commandId: 8 });
    result.complete();
    expect(c.notice).toContain('approval');
    expect(router.navigate).not.toHaveBeenCalled();
  });
  it('blocks retries after ambiguous success', () => {
    draft();
    c.review(null);
    close.next(true);
    result.next({});
    result.complete();
    expect(c.uncertain).toBe(true);
  });
  it('retains rejected drafts for correction', () => {
    draft();
    c.review(null);
    close.next(true);
    result.error({ status: 400 });
    expect(c.name).toBe('Revised method');
    expect(c.uncertain).toBe(false);
  });
  it('does not assume a timed out request failed to save', fakeAsync(() => {
    draft();
    c.review(null);
    close.next(true);
    tick(30001);
    expect(c.uncertain).toBe(true);
    expect(c.pending).toBe(false);
  }));
  it('does not lose unsaved edits on refresh', () => {
    draft();
    c.refresh();
    expect(service.getPaymentType).not.toHaveBeenCalled();
  });
  it('reloads after uncertainty', () => {
    draft();
    c.uncertain = true;
    c.refresh();
    expect(c.name).toBe('Local method');
    expect(c.uncertain).toBe(false);
  });
  it('blocks navigation during save', () => {
    draft();
    c.review(null);
    close.next(true);
    c.back();
    expect(router.navigate).not.toHaveBeenCalled();
  });
  it('supports Cancel without a write', () => {
    draft();
    c.back();
    expect(service.updatePaymentType).not.toHaveBeenCalled();
    expect(router.navigate).toHaveBeenCalledWith(['/organization/payment-types']);
  });
  it('filters codes and descriptions case-insensitively', () => {
    setup('list');
    c.query = ' test description ';
    expect(c.filtered.length).toBe(1);
    c.query = 'local';
    expect(c.filtered.length).toBe(1);
  });
  it('orders by position then name without mutating source rows', () => {
    setup('list');
    const rows = [
      { ...row, id: 8, name: 'Zulu', position: 2 },
      { ...row, id: 9, name: 'Alpha', position: 2 },
      { ...row, id: 10, name: 'First', position: 1 },
    ];
    c.accept(rows);
    expect(c.filtered.map((x) => x.name)).toEqual(['First', 'Alpha', 'Zulu']);
    expect(rows[0].name).toBe('Zulu');
  });
  it('bounds page after deleting the last page row', () => {
    setup('list');
    c.accept(Array.from({ length: 11 }, (_, i) => ({ ...row, id: i + 1 })));
    c.page = 1;
    c.confirmDelete(c.rows[10], null);
    close.next(true);
    result.next({ resourceId: 11 });
    result.complete();
    expect(c.page).toBe(0);
    expect(c.rows.length).toBe(10);
  });
  it('handles delete dialog dismissal without dereferencing an absent response', () => {
    setup('list');
    c.confirmDelete(c.rows[0], null);
    close.next(undefined);
    expect(service.deletePaymentType).not.toHaveBeenCalled();
    expect(c.deleting).toBeNull();
  });
  it('requires delete permission', () => {
    grants = ['UPDATE_PAYMENTTYPE'];
    setup('list');
    c.confirmDelete(c.rows[0], null);
    expect(dialog.open).not.toHaveBeenCalled();
  });
  it('does not offer deletion of system-defined types', () => {
    setup('list');
    c.rows[0].isSystemDefined = true;
    c.confirmDelete(c.rows[0], null);
    expect(dialog.open).not.toHaveBeenCalled();
  });
  it('rechecks delete permission after confirmation', () => {
    setup('list');
    c.confirmDelete(c.rows[0], null);
    grants = [];
    close.next(true);
    expect(service.deletePaymentType).not.toHaveBeenCalled();
  });
  it('keeps rows pending independent deletion approval', () => {
    setup('list');
    c.confirmDelete(c.rows[0], null);
    close.next(true);
    result.next({ commandId: 9 });
    result.complete();
    expect(c.rows.length).toBe(1);
    expect(c.notice).toContain('approval');
  });
  it('keeps referenced rows when the server rejects deletion', () => {
    setup('list');
    c.confirmDelete(c.rows[0], null);
    close.next(true);
    result.error({ status: 403 });
    expect(c.rows.length).toBe(1);
    expect(c.pending).toBe(false);
  });
  it('handles empty and malformed responses', () => {
    setup('list');
    c.accept([]);
    expect(c.totalPages).toBe(1);
    expect(c.visibleRows).toEqual([]);
    c.accept({});
    expect(c.loaded).toBe(false);
  });
  it('stops requests and dialog actions after teardown', () => {
    draft();
    c.review(null);
    close.next(true);
    c.ngOnDestroy();
    result.next({ resourceId: 5 });
    expect(router.navigate).not.toHaveBeenCalled();
  });
});
