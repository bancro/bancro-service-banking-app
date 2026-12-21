import { TestBed } from '@angular/core/testing';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { ReconciliationService } from './reconciliation.service';
import { provideHttpClient, withInterceptorsFromDi, withXhr } from '@angular/common/http';

describe('Reconciliation page API contract', () => {
  let service: ReconciliationService;
  let http: HttpTestingController;
  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [],
      providers: [provideHttpClient(withXhr(), withInterceptorsFromDi()), provideHttpClientTesting()],
    });
    service = TestBed.inject(ReconciliationService);
    http = TestBed.inject(HttpTestingController);
  });
  afterEach(() => http.verify());
  it('requests a bounded settlement detail page without fetching the legacy full batch', () => {
    service.batchLinesPage('batch-1', 250, 10).subscribe();
    const request = http.expectOne((req) => req.url === '/bancro/reconciliation/batches/batch-1/lines');
    expect(request.request.params.get('offset')).toBe('250');
    expect(request.request.params.get('limit')).toBe('10');
    request.flush({ batch: { id: 'batch-1' }, pageItems: [], totalFilteredRecords: 261 });
  });
  it('sends dates, rail and backend offsets for settlement batches', () => {
    service.batchPage('2026-12-01', '2026-12-05', 'NIP', 200, 50).subscribe();
    const request = http.expectOne((req) => req.url === '/bancro/reconciliation/batches');
    expect(request.request.params.get('paged')).toBe('true');
    expect(request.request.params.get('fromDate')).toBe('2026-12-01');
    expect(request.request.params.get('toDate')).toBe('2026-12-05');
    expect(request.request.params.get('rail')).toBe('NIP');
    expect(request.request.params.get('offset')).toBe('200');
    expect(request.request.params.get('limit')).toBe('50');
    request.flush({ pageItems: [], totalFilteredRecords: 230 });
  });
  it('sends the same scope with the selected resolution status for exceptions', () => {
    service.exceptionPage('2026-12-01', '2026-12-05', 'NPS', 'RESOLVED', 20, 10).subscribe();
    const request = http.expectOne((req) => req.url === '/bancro/reconciliation/exceptions');
    expect(request.request.params.get('resolutionStatus')).toBe('RESOLVED');
    expect(request.request.params.get('rail')).toBe('NPS');
    expect(request.request.params.get('fromDate')).toBe('2026-12-01');
    expect(request.request.params.get('toDate')).toBe('2026-12-05');
    expect(request.request.params.get('offset')).toBe('20');
    expect(request.request.params.get('limit')).toBe('10');
    request.flush({ pageItems: [], totalFilteredRecords: 21 });
  });
});
