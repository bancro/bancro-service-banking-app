import { UntypedFormBuilder } from '@angular/forms';
import { BehaviorSubject, Subject } from 'rxjs';
import { fakeAsync, tick } from '@angular/core/testing';
import { SearchJournalEntryComponent } from './search-journal-entry.component';
describe('Native journal search', () => {
  let component: SearchJournalEntryComponent;
  let service: any;
  let responses: Subject<any>[];
  let route: BehaviorSubject<any>;
  beforeEach(() => {
    responses = [];
    service = {
      getJournalEntries: jasmine.createSpy().and.callFake(() => {
        const response = new Subject<any>();
        responses.push(response);
        return response;
      }),
    };
    route = new BehaviorSubject({ offices: [{ id: 1, name: 'Office' }], glAccounts: [{ id: 2, name: 'Ledger' }] });
    component = new SearchJournalEntryComponent(
      service,
      { businessDate: new Date(2026, 11, 3), language: { code: 'en' } } as any,
      { data: route } as any,
      new UntypedFormBuilder(),
    );
  });
  afterEach(() => component.ngOnDestroy());
  const result = (index: number, total = 30) => {
    responses[index].next({ pageItems: [{ id: index + 1 }], totalFilteredRecords: total });
    responses[index].complete();
  };
  it('uses business dates and bounded backend paging', () => {
    component.ngOnInit();
    expect(component.form.value.toDate).toBe('2026-12-03');
    expect(service.getJournalEntries.calls.mostRecent().args.slice(1)).toEqual(['id', 'desc', 0, 10]);
    result(0);
    component.next();
    expect(service.getJournalEntries.calls.mostRecent().args.slice(3)).toEqual([10, 10]);
  });
  it('distinguishes manual system and unfiltered entry origins', () => {
    for (const [origin, key] of [
      ['manual', 'manualEntriesOnly'],
      ['system', 'systemEntriesOnly'],
    ]) {
      component.form.get('entryOrigin').setValue(origin);
      component.search();
      const filters = service.getJournalEntries.calls.mostRecent().args[0];
      expect(filters.find((x: any) => x.type === key).value).toBe(true);
      expect(
        filters.some((x: any) => x.type === (key === 'manualEntriesOnly' ? 'systemEntriesOnly' : 'manualEntriesOnly')),
      ).toBe(false);
    }
    component.form.get('entryOrigin').setValue('');
    component.search();
    expect(service.getJournalEntries.calls.mostRecent().args[0].some((x: any) => x.type.endsWith('EntriesOnly'))).toBe(
      false,
    );
  });
  it('rejects reversed invalid or future date ranges', () => {
    for (const value of [
      { fromDate: '2026-12-04' },
      { fromDate: '2026-02-30' },
      { submittedOnDateFrom: '2026-12-02', submittedOnDateTo: '2026-12-01' },
    ]) {
      component.form.patchValue(value);
      component.search();
      expect(component.error).toContain('valid date');
    }
    expect(service.getJournalEntries).not.toHaveBeenCalled();
  });
  it('rejects unknown office account and origin', () => {
    component.form.get('officeId').setValue(999);
    component.search();
    expect(component.error).toContain('available');
    component.form.patchValue({ officeId: '', glAccountId: 999 });
    component.search();
    expect(service.getJournalEntries).not.toHaveBeenCalled();
    component.form.patchValue({ glAccountId: '', entryOrigin: 'other' });
    component.search();
    expect(service.getJournalEntries).not.toHaveBeenCalled();
  });
  it('pages the applied filters even while a new draft is entered', () => {
    component.form.get('transactionId').setValue('first');
    component.search();
    result(0);
    component.form.get('transactionId').setValue('draft');
    component.next();
    expect(
      service.getJournalEntries.calls.mostRecent().args[0].find((x: any) => x.type === 'transactionId').value,
    ).toBe('first');
  });
  it('ignores stale responses when a new search starts', () => {
    component.search();
    component.search();
    responses[0].next({ pageItems: [{ id: 99 }], totalFilteredRecords: 99 });
    expect(component.rows).toEqual([]);
    expect(component.loading).toBe(true);
    result(1);
    expect(component.rows[0].id).toBe(2);
  });
  it('clears stale rows and reports API errors', () => {
    component.search();
    result(0);
    component.search();
    responses[1].error({ status: 500 });
    expect(component.rows).toEqual([]);
    expect(component.total).toBe(0);
    expect(component.loading).toBe(false);
    expect(component.error).toContain('could not');
  });
  it('recovers after timeout and cancels on teardown', fakeAsync(() => {
    component.search();
    tick(30001);
    expect(component.loading).toBe(false);
    expect(component.error).toContain('could not');
    component.search();
    component.ngOnDestroy();
    responses[1].next({ pageItems: [{ id: 3 }], totalFilteredRecords: 1 });
    expect(component.rows).toEqual([]);
  }));
  it('resets page and rejects unsupported sorts and sizes', () => {
    component.search();
    result(0);
    component.next();
    result(1);
    component.sort('glAccountCode');
    expect(component.page).toBe(0);
    expect(component.direction).toBe('asc');
    const count = service.getJournalEntries.calls.count();
    component.sort('unsafe');
    component.changePageSize('100000');
    expect(service.getJournalEntries.calls.count()).toBe(count);
    component.changePageSize('25');
    expect(service.getJournalEntries.calls.mostRecent().args.slice(3)).toEqual([0, 25]);
  });
  it('reset restores defaults and empty result paging stays zero', () => {
    component.form.patchValue({ transactionId: 'sample', entryOrigin: 'system' });
    component.reset();
    result(0, 0);
    expect(component.form.value.transactionId).toBe('');
    expect(component.start).toBe(0);
    expect(component.end).toBe(0);
    component.next();
    expect(service.getJournalEntries).toHaveBeenCalledTimes(1);
  });
});
