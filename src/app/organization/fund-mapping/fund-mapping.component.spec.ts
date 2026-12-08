import { fakeAsync, tick } from '@angular/core/testing';
import { BehaviorSubject, Subject, of, throwError } from 'rxjs';
import { FundMappingComponent } from './fund-mapping.component';

describe('Fund mapping search workflow', () => {
  let c: FundMappingComponent;
  let service: any;
  let response: Subject<any>;
  let data: BehaviorSubject<any>;
  const template = {
    loanProducts: [
      { id: 2, name: 'Test loan' },
      { id: 3, name: 'Other loan' },
    ],
    offices: [{ id: 1, name: 'Head office' }],
  };
  const row = {
    officeName: 'Head office',
    loanProductName: 'Test loan',
    count: 4,
    loanOutStanding: 2450.75,
    percentage: 72.5,
  };
  beforeEach(() => {
    response = new Subject();
    data = new BehaviorSubject({ advanceSearchTemplate: template });
    service = {
      retrieveAdvanceSearchResults: jasmine.createSpy().and.returnValue(response),
      getAdvanceSearchTemplate: jasmine.createSpy().and.returnValue(of(template)),
    };
    c = new FundMappingComponent({ data } as any, service);
    c.ngOnInit();
  });
  afterEach(() => c.ngOnDestroy());
  it('allows all-loan searches without optional filters', () => {
    expect(c.valid).toBe(true);
    c.search();
    expect(service.retrieveAdvanceSearchResults.calls.mostRecent().args[0]).toEqual({
      entities: ['loans'],
      locale: 'en',
      dateFormat: 'yyyy-MM-dd',
      includeOutstandingAmount: false,
      includeOutStandingAmountPercentage: false,
    });
  });
  it('maps overpaid and obligations-met labels to the correct statuses', () => {
    expect(c.statuses.find((x) => x.label === 'Overpaid').value).toBe('overpaid');
    expect(c.statuses.find((x) => x.label === 'Closed (obligations met)').value).toBe('closed');
  });
  it('retains multiple status selections', () => {
    c.toggleStatus('active', true);
    c.toggleStatus('overpaid', true);
    c.toggleStatus('active', true);
    expect(c.payload().loanStatus).toEqual(['active', 'overpaid']);
    c.toggleStatus('active', false);
    expect(c.payload().loanStatus).toEqual(['overpaid']);
  });
  it('rejects unsupported statuses', () => {
    c.selectedStatuses = ['arrears'];
    expect(c.valid).toBe(false);
    c.search();
    expect(service.retrieveAdvanceSearchResults).not.toHaveBeenCalled();
  });
  it('allows multiple available products and ignores duplicate selection', () => {
    c.toggleSelection('productIds', 2, true);
    c.toggleSelection('productIds', 3, true);
    c.toggleSelection('productIds', 2, true);
    expect(c.payload().loanProducts).toEqual([2, 3]);
  });
  it('rejects unavailable product and office ids', () => {
    c.productIds = [8];
    expect(c.valid).toBe(false);
    c.productIds = [];
    c.officeIds = [8];
    expect(c.valid).toBe(false);
  });
  it('omits empty selection arrays instead of sending invalid API fields', () => {
    c.toggleSelection('productIds', 2, true);
    c.toggleSelection('productIds', 2, false);
    expect(c.payload().loanProducts).toBeUndefined();
    expect(c.payload().offices).toBeUndefined();
  });
  it('does not accept unknown checkbox values', () => {
    c.toggleSelection('officeIds', 9, true);
    c.toggleStatus('unknown', true);
    expect(c.officeIds).toEqual([]);
    expect(c.selectedStatuses).toEqual([]);
  });
  it('requires complete chronological dates only when date filtering is enabled', () => {
    c.dateType = 'approvalDate';
    expect(c.valid).toBe(false);
    c.fromDate = '2026-12-04';
    c.toDate = '2026-12-03';
    expect(c.valid).toBe(false);
    c.toDate = '2026-12-04';
    expect(c.valid).toBe(true);
  });
  it('rejects invalid calendar dates', () => {
    c.dateType = 'createdDate';
    c.fromDate = '2026-02-30';
    c.toDate = '2026-03-04';
    expect(c.valid).toBe(false);
  });
  it('omits stale date values when any-date is selected', () => {
    c.fromDate = '2026-01-01';
    c.toDate = '2026-12-04';
    expect(c.payload().loanFromDate).toBeUndefined();
    expect(c.valid).toBe(true);
  });
  it('sends dates without browser timezone conversion', () => {
    c.dateType = 'createdDate';
    c.fromDate = '2026-01-01';
    c.toDate = '2026-12-04';
    expect(c.payload().loanFromDate).toBe('2026-01-01');
    expect(c.payload().dateFormat).toBe('yyyy-MM-dd');
  });
  it('does not force amount or percentage filters on first load', () => {
    expect(c.amount.enabled).toBe(false);
    expect(c.percentage.enabled).toBe(false);
  });
  it('accepts zero as a range endpoint and exact value', () => {
    c.amount = { enabled: true, operator: 'between', minimum: 0, maximum: 0, value: null };
    expect(c.valid).toBe(true);
    c.percentage = { enabled: true, operator: '=', minimum: null, maximum: null, value: 0 };
    expect(c.valid).toBe(true);
  });
  it('rejects reversed ranges', () => {
    c.amount = { enabled: true, operator: 'between', minimum: 10, maximum: 1, value: null };
    expect(c.valid).toBe(false);
  });
  it('rejects missing, negative and nonfinite values', () => {
    c.percentage.enabled = true;
    c.percentage.operator = '=';
    for (const value of [null, -1, NaN, Infinity]) {
      c.percentage.value = value;
      expect(c.valid).toBe(false);
    }
  });
  it('rejects unsupported comparison operators', () => {
    c.amount = { enabled: true, operator: 'anything', minimum: 0, maximum: 10, value: 0 };
    expect(c.valid).toBe(false);
  });
  it('sends only the active comparison branch', () => {
    c.amount = { enabled: true, operator: '>=', minimum: 1, maximum: 10, value: 4 };
    expect(c.payload().outstandingAmount).toBe(4);
    expect(c.payload().minOutstandingAmount).toBeUndefined();
  });
  it('ignores stale values when a comparison is disabled', () => {
    c.amount.value = -1;
    c.amount.operator = 'bad';
    expect(c.valid).toBe(true);
    expect(c.payload().outstandingAmountCondition).toBeUndefined();
  });
  it('blocks duplicate requests and filter changes while searching', () => {
    c.search();
    c.search();
    c.toggleStatus('active', true);
    c.toggleSelection('productIds', 2, true);
    expect(service.retrieveAdvanceSearchResults).toHaveBeenCalledTimes(1);
    expect(c.selectedStatuses).toEqual([]);
    expect(c.productIds).toEqual([]);
  });
  it('reads returned summary fields without mutating response', () => {
    c.search();
    response.next([row]);
    response.complete();
    expect(c.searching).toBe(false);
    expect(c.visibleRows[0].loanOutStanding).toBe(2450.75);
    expect(c.rows[0]).not.toBe(row);
  });
  it('marks valid empty responses as searched', () => {
    c.search();
    response.next([]);
    response.complete();
    expect(c.searched).toBe(true);
    expect(c.filtered.length).toBe(0);
    expect(c.error).toBe('');
  });
  it('rejects malformed results without presenting a successful empty search', () => {
    c.search();
    response.next([{ ...row, count: '4' }]);
    response.complete();
    expect(c.searched).toBe(false);
    expect(c.error).toContain('could not be read');
  });
  it('clears obsolete results when a new request fails', () => {
    c.rows = [row];
    c.searched = true;
    c.search();
    response.error({ status: 500 });
    expect(c.rows).toEqual([]);
    expect(c.searched).toBe(false);
    expect(c.searching).toBe(false);
    expect(c.error).toContain('could not be loaded');
  });
  it('allows safe search retry after a timeout', fakeAsync(() => {
    c.search();
    tick(30001);
    expect(c.searching).toBe(false);
    expect(c.error).toContain('could not be loaded');
  }));
  it('signals when displayed results belong to previous filters', () => {
    c.search();
    response.next([row]);
    response.complete();
    expect(c.resultsStale).toBe(false);
    c.toggleStatus('active', true);
    expect(c.resultsStale).toBe(true);
  });
  it('sorts numeric columns numerically and does not mutate response order', () => {
    c.rows = [row, { ...row, count: 20 }, { ...row, count: 2 }];
    c.sort('count');
    expect(c.filtered.map((x) => x.count)).toEqual([2, 4, 20]);
    expect(c.rows[0].count).toBe(4);
    c.sort('count');
    expect(c.filtered.map((x) => x.count)).toEqual([20, 4, 2]);
  });
  it('searches office and product names without case sensitivity', () => {
    c.rows = [row, { ...row, officeName: 'West', loanProductName: 'Other' }];
    c.query = ' TEST ';
    expect(c.filtered.length).toBe(1);
    c.query = 'west';
    expect(c.filtered[0].officeName).toBe('West');
  });
  it('paginates aggregate rows', () => {
    c.rows = Array.from({ length: 12 }, (_, i) => ({ ...row, officeName: String(i).padStart(2, '0') }));
    expect(c.totalPages).toBe(2);
    expect(c.visibleRows.length).toBe(10);
    c.page = 1;
    expect(c.visibleRows.length).toBe(2);
  });
  it('resets filters and results together', () => {
    c.rows = [row];
    c.searched = true;
    c.productIds = [2];
    c.amount.enabled = true;
    c.reset();
    expect(c.valid).toBe(true);
    expect(c.rows).toEqual([]);
    expect(c.searched).toBe(false);
    expect(c.productIds).toEqual([]);
  });
  it('does not reset during an active request', () => {
    c.productIds = [2];
    c.search();
    c.reset();
    expect(c.productIds).toEqual([2]);
  });
  it('rejects missing search option templates', () => {
    data.next({});
    expect(c.loaded).toBe(false);
    expect(c.valid).toBe(false);
    c.search();
    expect(service.retrieveAdvanceSearchResults).not.toHaveBeenCalled();
  });
  it('reloads unavailable options', () => {
    data.next({});
    c.reloadOptions();
    expect(c.loaded).toBe(true);
    expect(c.error).toBe('');
  });
  it('retains unavailable state when reloading fails', () => {
    data.next({});
    service.getAdvanceSearchTemplate.and.returnValue(throwError(() => ({ status: 503 })));
    c.reloadOptions();
    expect(c.loaded).toBe(false);
    expect(c.loading).toBe(false);
    expect(c.error).toContain('unavailable');
  });
  it('stops processing responses when the route is destroyed', () => {
    c.search();
    c.ngOnDestroy();
    response.next([row]);
    expect(c.rows).toEqual([]);
    expect(c.searching).toBe(false);
  });
});
