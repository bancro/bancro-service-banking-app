import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { ActivityTrailService, activityDate } from './activity-trail.service';
import { provideHttpClient, withInterceptorsFromDi, withXhr } from '@angular/common/http';

describe('ActivityTrailService', () => {
  let service: ActivityTrailService;
  let http: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [],
      providers: [provideHttpClient(withXhr(), withInterceptorsFromDi()), provideHttpClientTesting()],
    });
    service = TestBed.inject(ActivityTrailService);
    http = TestBed.inject(HttpTestingController);
  });

  afterEach(() => http.verify());

  it('normalizes native MySQL date-time arrays before they reach Angular date pipes', () => {
    let result: any;
    service.searchPage().subscribe((page) => (result = page));
    const request = http.expectOne((r) => r.url === '/bancro/activity');
    request.flush({ totalFilteredRecords: 1, pageItems: [{ id: 'event', created_at: [2026, 12, 4, 10, 23, 45] }] });
    const date: Date = result.pageItems[0].created_at;
    expect(date instanceof Date).toBe(true);
    expect(date.getFullYear()).toBe(2026);
    expect(date.getMonth()).toBe(11);
    expect(date.getHours()).toBe(10);
    expect(date.getMinutes()).toBe(23);
    expect(date.getSeconds()).toBe(45);
  });

  it('accepts ISO timestamps and rejects malformed legacy dates without breaking the feed', () => {
    expect(activityDate('2026-12-04T09:00:00Z').toISOString()).toBe('2026-12-04T09:00:00.000Z');
    for (const value of [null, '', 'invalid-date', {}, [2026, 2, 30, 10, 0, 0], [2026, 12, 4, 25, 0, 0], [2026, 12]]) {
      expect(activityDate(value)).toBeNull();
    }
    expect(activityDate([2024, 2, 29, 0, 0, 0])).not.toBeNull();
  });

  it('requests server paging and retains all filter and permission-scope inputs', () => {
    let result: any;
    service
      .searchPage(
        {
          category: 'TELLER',
          action: 'DEPOSIT',
          status: 'SUCCESS',
          mine: true,
          userId: 42,
          username: 'checker',
          transactionReference: 'ref',
          entityType: 'ACCOUNT',
          entityId: '9',
        },
        100,
        50,
      )
      .subscribe((page) => (result = page));
    const request = http.expectOne((r) => r.url === '/bancro/activity');
    expect(request.request.params.get('paged')).toBe('true');
    expect(request.request.params.get('offset')).toBe('100');
    expect(request.request.params.get('limit')).toBe('50');
    expect(request.request.params.get('mine')).toBe('true');
    expect(request.request.params.get('status')).toBe('SUCCESS');
    expect(request.request.params.get('entityId')).toBe('9');
    request.flush({ totalFilteredRecords: 123, pageItems: [{ id: 'page-3' }] });
    expect(result.totalFilteredRecords).toBe(123);
    expect(result.pageItems[0].id).toBe('page-3');
  });

  it('requests all-date totals with the same applied activity filters', () => {
    let totals: any;
    service
      .summary({ category: 'TELLER', status: 'FAILED', mine: true, username: 'maker' })
      .subscribe((x) => (totals = x));
    const request = http.expectOne((r) => r.url === '/bancro/activity/summary');
    expect(request.request.method).toBe('GET');
    expect(request.request.params.get('filtered')).toBe('true');
    expect(request.request.params.get('category')).toBe('TELLER');
    expect(request.request.params.get('status')).toBe('FAILED');
    expect(request.request.params.get('mine')).toBe('true');
    expect(request.request.params.get('username')).toBe('maker');
    request.flush({ total: 42, failed: 42, teller: 42, payments: 0 });
    expect(totals.total).toBe(42);
  });

  it('does not turn a missing, malformed or legacy summary into zero activity', () => {
    for (const payload of [
      { today: 0 },
      {},
      null,
      { total: -1, failed: 0, teller: 0, payments: 0 },
      { total: 1.5, failed: 0, teller: 0, payments: 0 },
    ]) {
      let error: any;
      service.summary().subscribe({ next: () => fail('Invalid totals were accepted'), error: (e) => (error = e) });
      http.expectOne((r) => r.url === '/bancro/activity/summary').flush(payload);
      expect(error).toBeTruthy();
    }
  });

  it('sends the complete activity filter set', () => {
    service
      .search({
        category: 'TELLER',
        action: 'COMMAND_APPROVED',
        status: 'SUCCESS',
        transactionReference: 'BNC-1',
        entityType: 'TELLER_COMMAND',
        entityId: 'abc',
        username: 'checker',
        userId: 42,
        mine: true,
        limit: 999,
      })
      .subscribe();

    const request = http.expectOne((r) => r.url === '/bancro/activity');
    expect(request.request.params.get('category')).toBe('TELLER');
    expect(request.request.params.get('action')).toBe('COMMAND_APPROVED');
    expect(request.request.params.get('status')).toBe('SUCCESS');
    expect(request.request.params.get('transactionReference')).toBe('BNC-1');
    expect(request.request.params.get('entityType')).toBe('TELLER_COMMAND');
    expect(request.request.params.get('entityId')).toBe('abc');
    expect(request.request.params.get('username')).toBe('checker');
    expect(request.request.params.get('userId')).toBe('42');
    expect(request.request.params.get('mine')).toBe('true');
    expect(request.request.params.get('limit')).toBe('999');
    request.flush([]);
  });
});
