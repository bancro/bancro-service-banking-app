import { BehaviorSubject, Subject } from 'rxjs';
import { fakeAsync, tick } from '@angular/core/testing';
import { ViewJournalEntryTransactionComponent } from './view-journal-entry-transaction.component';
describe('Native journal transaction details', () => {
  let component: ViewJournalEntryTransactionComponent;
  let route: BehaviorSubject<any>;
  let response: Subject<any>;
  let refreshed: Subject<any>;
  let closed: Subject<any>;
  let service: any;
  let router: any;
  let dialog: any;
  let ref: any;
  let location: any;
  let grants: string[];
  let rows: any[];
  beforeEach(() => {
    rows = [
      { id: 1, transactionId: 'TX1', manualEntry: true, reversed: false, amount: 20.1, entryType: { value: 'DEBIT' } },
      { id: 2, transactionId: 'TX1', manualEntry: true, reversed: false, amount: 20.01, entryType: { value: 'DEBIT' } },
    ];
    route = new BehaviorSubject({ title: 'View Transaction', transaction: { pageItems: rows } });
    response = new Subject();
    refreshed = new Subject();
    closed = new Subject();
    grants = ['ALL_FUNCTIONS'];
    service = {
      revertTransaction: jasmine.createSpy().and.returnValue(response),
      getJournalEntry: jasmine.createSpy().and.returnValue(refreshed),
    };
    router = { navigate: jasmine.createSpy() };
    location = { back: jasmine.createSpy() };
    ref = { close: jasmine.createSpy(), afterClosed: () => closed };
    dialog = { open: jasmine.createSpy().and.returnValue(ref) };
    component = new ViewJournalEntryTransactionComponent(
      service,
      { data: route, snapshot: { paramMap: { get: () => 'TX1' } } } as any,
      router,
      dialog,
      location,
      { getCredentials: () => ({ permissions: grants }) } as any,
    );
    component.ngOnInit();
  });
  afterEach(() => component.ngOnDestroy());
  it('handles empty and transfer records without offering reversal', () => {
    route.next({ title: 'View Transaction', transaction: { pageItems: [] } });
    expect(component.canReverse).toBe(false);
    expect(component.first).toEqual({});
    route.next({ title: 'View Transfer', transferJournalEntryData: { journalEntryData: { content: rows } } });
    expect(component.rows.length).toBe(2);
    expect(component.canReverse).toBe(false);
  });
  it('sorts decimal amounts numerically without changing source records', () => {
    component.sort('debit');
    expect(component.rows.map((x) => x.id)).toEqual([2, 1]);
    expect(rows.map((x) => x.id)).toEqual([1, 2]);
  });
  it('handles cancelled and dismissed confirmations safely', () => {
    component.revertTransaction();
    component.revertTransaction();
    expect(dialog.open).toHaveBeenCalledTimes(1);
    closed.next(undefined);
    expect(component.confirmationOpen).toBe(false);
    expect(service.revertTransaction).not.toHaveBeenCalled();
  });
  it('rechecks permission at confirmation', () => {
    component.revertTransaction();
    grants = [];
    closed.next({ revert: true, comments: '' });
    expect(service.revertTransaction).not.toHaveBeenCalled();
  });
  it('blocks system reversed or mixed-transaction rows', () => {
    for (const patch of [{ manualEntry: false }, { reversed: true }, { transactionId: 'other' }]) {
      route.next({ title: 'View Transaction', transaction: { pageItems: [rows[0], { ...rows[1], ...patch }] } });
      expect(component.canReverse).toBe(false);
      component.revertTransaction();
    }
    expect(dialog.open).not.toHaveBeenCalled();
  });
  it('submits once and marks reversal only after transaction confirmation', () => {
    component.revertTransaction();
    closed.next({ revert: true, comments: 'Correction' });
    closed.next({ revert: true, comments: 'Correction' });
    expect(service.revertTransaction).toHaveBeenCalledTimes(1);
    expect(service.revertTransaction).toHaveBeenCalledWith('TX1', 'Correction');
    expect(component.rows[0].reversed).toBe(false);
    response.next({ transactionId: 'TX2' });
    response.complete();
    expect(component.rows.every((x) => x.reversed)).toBe(true);
    expect(rows[0].reversed).toBe(false);
    component.openReversal();
    expect(router.navigate).toHaveBeenCalledWith(['/accounting/journal-entries/transactions/view', 'TX2']);
  });
  it('retains saved state for a queued approval', () => {
    component.revertTransaction();
    closed.next({ revert: true, comments: '' });
    response.next({ commandId: 3 });
    response.complete();
    expect(component.notice).toContain('approval');
    expect(component.rows[0].reversed).toBe(false);
    expect(component.reversalId).toBe('');
  });
  it('requires a fresh server read after an uncertain error', () => {
    component.revertTransaction();
    closed.next({ revert: true, comments: '' });
    response.error({ status: 500 });
    expect(component.needsRefresh).toBe(true);
    component.revertTransaction();
    expect(service.revertTransaction).toHaveBeenCalledTimes(1);
    component.refresh();
    refreshed.next({ pageItems: rows.map((x) => ({ ...x, reversed: true })) });
    refreshed.complete();
    expect(component.needsRefresh).toBe(false);
    expect(component.canReverse).toBe(false);
  });
  it('leaves reversal blocked when refresh fails', () => {
    component.needsRefresh = true;
    component.refresh();
    refreshed.error({ status: 500 });
    expect(component.needsRefresh).toBe(true);
    expect(component.refreshing).toBe(false);
  });
  it('times out without claiming successful reversal', fakeAsync(() => {
    component.revertTransaction();
    closed.next({ revert: true, comments: '' });
    tick(30001);
    expect(component.pending).toBe(false);
    expect(component.needsRefresh).toBe(true);
    expect(component.rows[0].reversed).toBe(false);
  }));
  it('rejects oversized comments and never posts from Back', () => {
    component.revertTransaction();
    closed.next({ revert: true, comments: 'x'.repeat(501) });
    expect(component.error).toContain('500');
    component.goBack();
    expect(location.back).toHaveBeenCalled();
    expect(service.revertTransaction).not.toHaveBeenCalled();
  });
  it('cancels stale route responses and closes its confirmation', () => {
    component.revertTransaction();
    closed.next({ revert: true, comments: '' });
    route.next({ title: 'View Transaction', transaction: { pageItems: [{ ...rows[0], transactionId: 'NEXT' }] } });
    response.next({ transactionId: 'OLD' });
    expect(component.transactionId).toBe('NEXT');
    expect(component.reversalId).toBe('');
    expect(ref.close).toHaveBeenCalled();
  });
  it('opens an accessible entry popup and bounds paging', () => {
    component.viewJournalEntry(rows[0]);
    expect(dialog.open.calls.mostRecent().args[1].ariaLabelledBy).toBe('journal-detail-title');
    component.next();
    expect(component.page).toBe(0);
    component.changePageSize('25');
    expect(component.pageSize).toBe(25);
    component.changePageSize('999');
    expect(component.pageSize).toBe(25);
  });
});
