import { UntypedFormBuilder } from '@angular/forms';
import { fakeAsync, tick } from '@angular/core/testing';
import { BehaviorSubject, Subject, of } from 'rxjs';
import { MigrateOpeningBalancesComponent } from './migrate-opening-balances.component';

describe('Opening balances native workflow', () => {
  let c: MigrateOpeningBalancesComponent;
  let service: any;
  let router: any;
  let dialog: any;
  let closed: Subject<any>;
  let response: Subject<any>;
  let lookup: Subject<any>;
  let grants: string[];
  let routeData: BehaviorSubject<any>;
  const account = (id: number, name: string) => ({
    glAccountId: id,
    glAccountName: name,
    glAccountCode: String(id),
    glAccountType: { id: 1, value: 'Asset' },
  });
  function data(officeId: number = 1): any {
    return {
      officeId,
      contraAccount: { id: 99, name: 'Opening contra', glCode: '999' },
      assetAccountOpeningBalances: [account(10, 'Cash'), account(11, 'Bank')],
      equityAccountOpeningBalances: [account(12, 'Capital')],
    };
  }
  beforeEach(() => {
    grants = ['ALL_FUNCTIONS'];
    closed = new Subject();
    response = new Subject();
    lookup = new Subject();
    service = {
      retrieveOpeningBalances: jasmine.createSpy().and.returnValue(lookup),
      defineOpeningBalances: jasmine.createSpy().and.returnValue(response),
    };
    router = { navigate: jasmine.createSpy() };
    dialog = { open: jasmine.createSpy().and.returnValue({ afterClosed: () => closed, close: jasmine.createSpy() }) };
    routeData = new BehaviorSubject({
      offices: [
        { id: 1, name: 'Head Office' },
        { id: 2, name: 'Branch' },
      ],
      currencies: {
        selectedCurrencyOptions: [
          { code: 'NGN', decimalPlaces: 2 },
          { code: 'JPY', decimalPlaces: 0 },
        ],
      },
    });
    c = new MigrateOpeningBalancesComponent(
      new UntypedFormBuilder(),
      service,
      { businessDate: new Date(2026, 11, 3), language: { code: 'en' } } as any,
      { data: routeData } as any,
      router,
      {} as any,
      { open: jasmine.createSpy() } as any,
      { getCredentials: () => ({ permissions: grants }) } as any,
      dialog,
    );
    c.ngOnInit();
  });
  afterEach(() => c.ngOnDestroy());
  function retrieve(value: any = data()) {
    c.openingBalancesForm.patchValue({ officeId: 1, currencyCode: 'NGN' });
    c.retrieveOpeningBalances();
    lookup.next(value);
    lookup.complete();
  }
  function balanced() {
    retrieve();
    c.glAccountEntries.at(0).patchValue({ debit: '0.10' });
    c.glAccountEntries.at(1).patchValue({ debit: '0.20' });
    c.glAccountEntries.at(2).patchValue({ credit: '0.30' });
  }
  function confirm() {
    c.submit({} as any);
    closed.next(true);
    closed.complete();
  }
  it('requires known office and currency before retrieval', () => {
    c.retrieveOpeningBalances();
    c.openingBalancesForm.patchValue({ officeId: 999, currencyCode: 'FAKE' });
    c.retrieveOpeningBalances();
    expect(service.retrieveOpeningBalances).not.toHaveBeenCalled();
  });
  it('sends the selected currency and office to retrieval', () => {
    retrieve();
    expect(service.retrieveOpeningBalances).toHaveBeenCalledWith('1', 'NGN');
    expect(c.glAccountEntries.length).toBe(3);
    expect(c.loadedOffice).toBe(1);
  });
  it('repeated retrieval replaces rather than appends rows', () => {
    retrieve();
    c.glAccountEntries.at(0).patchValue({ debit: '5' });
    service.retrieveOpeningBalances.and.returnValue(of(data()));
    c.retrieveOpeningBalances();
    expect(c.glAccountEntries.length).toBe(3);
    expect(c.glAccountEntries.at(0).value.debit).toBe('');
  });
  it('changing office clears the old draft and cancels lookup', () => {
    c.openingBalancesForm.patchValue({ officeId: 1, currencyCode: 'NGN' });
    c.retrieveOpeningBalances();
    c.openingBalancesForm.get('officeId').setValue(2);
    lookup.next(data());
    expect(c.openingBalancesData).toBeNull();
    expect(c.loading).toBe(false);
    expect(c.glAccountEntries.length).toBe(0);
  });
  it('changing currency clears previously retrieved rows', () => {
    balanced();
    c.openingBalancesForm.get('currencyCode').setValue('JPY');
    expect(c.glAccountEntries.length).toBe(0);
    expect(c.validDraft).toBe(false);
  });
  it('a replaced lookup cannot overwrite the current response', () => {
    c.openingBalancesForm.patchValue({ officeId: 1, currencyCode: 'NGN' });
    c.retrieveOpeningBalances();
    const latest = new Subject<any>();
    service.retrieveOpeningBalances.and.returnValue(latest);
    c.retrieveOpeningBalances();
    lookup.next(data(2));
    latest.next(data());
    latest.complete();
    expect(c.loadedOffice).toBe(1);
    expect(c.glAccountEntries.length).toBe(3);
  });
  it('rejects the wrong office or missing contra-account', () => {
    retrieve(data(2));
    expect(c.openingBalancesData).toBeNull();
    expect(c.error).toContain('incomplete');
    service.retrieveOpeningBalances.and.returnValue(of({ officeId: 1 }));
    c.retrieveOpeningBalances();
    expect(c.openingBalancesData).toBeNull();
  });
  it('rejects duplicate, invalid and contra account rows', () => {
    c.openingBalancesForm.patchValue({ officeId: 1, currencyCode: 'NGN' });
    for (const rows of [[account(10, 'A'), account(10, 'B')], [account(0, 'Bad')], [account(99, 'Contra')]]) {
      service.retrieveOpeningBalances.and.returnValue(of({ ...data(), assetAccountOpeningBalances: rows }));
      c.retrieveOpeningBalances();
      expect(c.openingBalancesData).toBeNull();
    }
  });
  it('preserves existing amounts on the correct debit and credit sides', () => {
    const value = data();
    value.assetAccountOpeningBalances[0] = { ...account(10, 'Cash'), entryType: { id: 2 }, amount: 12.5 };
    value.equityAccountOpeningBalances[0] = { ...account(12, 'Capital'), entryType: { id: 1 }, amount: 12.5 };
    retrieve(value);
    expect(c.totalLabel('debit')).toBe('12.50');
    expect(c.totalLabel('credit')).toBe('12.50');
  });
  it('handles an empty eligible account list without enabling submission', () => {
    retrieve({ officeId: 1, contraAccount: { id: 99 } });
    expect(c.glAccountEntries.length).toBe(0);
    expect(c.validDraft).toBe(false);
  });
  it('adds 0.10 and 0.20 exactly and matches 0.30', () => {
    balanced();
    expect(c.totalLabel('debit')).toBe('0.30');
    expect(c.balanced).toBe(true);
    expect(c.validDraft).toBe(true);
  });
  it('rejects negative, malformed, excessive precision and unsafe amounts', () => {
    balanced();
    for (const amount of ['-1', '1e2', 'NaN', '0.001', '9007199254740992']) {
      c.glAccountEntries.at(0).patchValue({ debit: amount });
      expect(c.validDraft).toBe(false);
      expect(c.rowInvalid(0)).toBe(true);
    }
  });
  it('rejects unsafe summed totals', () => {
    balanced();
    c.glAccountEntries.at(0).patchValue({ debit: '90071992547409.90' });
    c.glAccountEntries.at(1).patchValue({ debit: '0.02' });
    expect(c.total('debit')).toBeNull();
  });
  it('applies zero-decimal currency precision', () => {
    c.openingBalancesForm.get('currencyCode').setValue('JPY');
    expect(c.units('1.1')).toBeNull();
    expect(c.units('1.00')).toBe(1);
  });
  it('allows unused blank rows but rejects zero-only totals', () => {
    retrieve();
    expect(c.validDraft).toBe(false);
    c.glAccountEntries.at(0).patchValue({ debit: '1' });
    c.glAccountEntries.at(2).patchValue({ credit: '1' });
    expect(c.validDraft).toBe(true);
    expect(c.rowInvalid(1)).toBe(false);
  });
  it('rejects both debit and credit on one account', () => {
    balanced();
    c.glAccountEntries.at(0).patchValue({ credit: '0.10' });
    expect(c.rowInvalid(0)).toBe(true);
    expect(c.validDraft).toBe(false);
  });
  it('rejects invalid, old and future dates', () => {
    balanced();
    for (const date of ['', '2026-02-30', '1999-12-31', '2026-12-04']) {
      c.openingBalancesForm.get('transactionDate').setValue(date);
      c.submit({} as any);
    }
    expect(dialog.open).not.toHaveBeenCalled();
  });
  it('rejects account ID tampering', () => {
    balanced();
    c.glAccountEntries.at(0).patchValue({ glAccountId: 999 });
    expect(c.validDraft).toBe(false);
  });
  it('uses the exact define-opening-balance permission', () => {
    grants = ['DEFINEOPENINGBALANCE_JOURNALENTRY'];
    expect(c.canSave).toBe(true);
    grants = ['CREATE_JOURNALENTRY'];
    expect(c.canSave).toBe(false);
  });
  it('checks permission again when the review closes', () => {
    balanced();
    c.submit({} as any);
    grants = [];
    closed.next(true);
    expect(service.defineOpeningBalances).not.toHaveBeenCalled();
  });
  it('opens only one review and cancellation never submits', () => {
    balanced();
    c.submit({} as any);
    c.submit({} as any);
    expect(dialog.open).toHaveBeenCalledTimes(1);
    closed.next(false);
    expect(c.confirming).toBe(false);
    expect(service.defineOpeningBalances).not.toHaveBeenCalled();
  });
  it('does not submit a draft changed after opening review', () => {
    balanced();
    c.submit({} as any);
    c.openingBalancesForm.get('transactionDate').setValue('2026-12-02');
    closed.next(true);
    expect(service.defineOpeningBalances).not.toHaveBeenCalled();
  });
  it('sends a clean immutable payload only after confirmation', () => {
    balanced();
    const before = JSON.stringify(c.openingBalancesForm.value);
    confirm();
    expect(service.defineOpeningBalances).toHaveBeenCalledWith({
      officeId: 1,
      currencyCode: 'NGN',
      transactionDate: '2026-12-03',
      dateFormat: 'yyyy-MM-dd',
      locale: 'en',
      debits: [
        { glAccountId: 10, amount: 0.1 },
        { glAccountId: 11, amount: 0.2 },
      ],
      credits: [{ glAccountId: 12, amount: 0.3 }],
    });
    expect(JSON.stringify(c.openingBalancesForm.value)).toBe(before);
  });
  it('blocks duplicate submission and cancellation while pending', () => {
    balanced();
    confirm();
    c.submit({} as any);
    c.cancel();
    expect(service.defineOpeningBalances).toHaveBeenCalledTimes(1);
    expect(router.navigate).not.toHaveBeenCalled();
  });
  it('navigates only on a confirmed transaction ID', () => {
    balanced();
    confirm();
    response.next({ transactionId: 'TX-QA' });
    response.complete();
    expect(router.navigate).toHaveBeenCalledWith(['/accounting/journal-entries/transactions/view', 'TX-QA']);
    expect(c.pending).toBe(false);
  });
  it('keeps approval responses distinct from completed postings', () => {
    balanced();
    confirm();
    response.next({ commandId: 1 });
    response.complete();
    expect(c.notice).toContain('approval');
    expect(c.locked).toBe(true);
    expect(router.navigate).not.toHaveBeenCalled();
  });
  it('retains amounts after a rejected request', () => {
    balanced();
    confirm();
    response.error({ status: 400 });
    expect(c.uncertain).toBe(false);
    expect(c.validDraft).toBe(true);
    expect(c.pending).toBe(false);
    expect(c.error).toContain('rejected');
  });
  it('blocks retry after server/network uncertainty', () => {
    balanced();
    confirm();
    response.error({ status: 500 });
    expect(c.uncertain).toBe(true);
    c.retrieveOpeningBalances();
    c.submit({} as any);
    expect(service.defineOpeningBalances).toHaveBeenCalledTimes(1);
    expect(c.glAccountEntries.length).toBe(3);
  });
  it('times out unresolved posting without allowing duplicate execution', fakeAsync(() => {
    balanced();
    confirm();
    tick(30001);
    expect(c.uncertain).toBe(true);
    expect(c.pending).toBe(false);
  }));
  it('clears stale data and allows retry after lookup failure', () => {
    c.openingBalancesForm.patchValue({ officeId: 1, currencyCode: 'NGN' });
    c.retrieveOpeningBalances();
    lookup.error({ status: 500 });
    expect(c.loading).toBe(false);
    expect(c.openingBalancesData).toBeNull();
    service.retrieveOpeningBalances.and.returnValue(of(data()));
    c.retrieveOpeningBalances();
    expect(c.glAccountEntries.length).toBe(3);
  });
  it('times out a stuck lookup', fakeAsync(() => {
    c.openingBalancesForm.patchValue({ officeId: 1, currencyCode: 'NGN' });
    c.retrieveOpeningBalances();
    tick(30001);
    expect(c.loading).toBe(false);
    expect(c.error).toContain('retrieve');
  }));
  it('teardown cancels unresolved reads and writes', () => {
    balanced();
    confirm();
    c.ngOnDestroy();
    response.next({ transactionId: 'LATE' });
    expect(router.navigate).not.toHaveBeenCalled();
  });
  it('Cancel returns to accounting without a command', () => {
    balanced();
    c.cancel();
    expect(router.navigate).toHaveBeenCalledWith(['/accounting']);
    expect(service.defineOpeningBalances).not.toHaveBeenCalled();
  });
  it('pages without losing amounts or excluding hidden rows from totals', () => {
    const value = data();
    value.assetAccountOpeningBalances = Array.from({ length: 12 }, (_, i) => account(i + 20, 'Account ' + i));
    retrieve(value);
    c.glAccountEntries.at(0).patchValue({ debit: '5' });
    c.glAccountEntries.at(11).patchValue({ credit: '5' });
    expect(c.visibleIndices.length).toBe(10);
    c.movePage(1);
    expect(c.visibleIndices).toEqual([10, 11, 12]);
    expect(c.validDraft).toBe(true);
    c.movePage(1);
    expect(c.page).toBe(1);
    c.movePage(-1);
    expect(c.glAccountEntries.at(0).value.debit).toBe('5');
    c.changePageSize(0);
    expect(c.pageSize).toBe(10);
    c.changePageSize(25);
    expect(c.visibleIndices.length).toBe(13);
  });
  it('searches all account rows using stable form indices and resets paging', () => {
    balanced();
    c.filterAccounts('capital');
    expect(c.visibleIndices).toEqual([2]);
    expect(c.totalLabel('debit')).toBe('0.30');
    expect(c.totalLabel('credit')).toBe('0.30');
    c.filterAccounts('11');
    expect(c.visibleIndices).toEqual([1]);
    c.filterAccounts('absent');
    expect(c.visibleIndices).toEqual([]);
    expect(c.page).toBe(0);
    expect(c.validDraft).toBe(true);
  });
});
