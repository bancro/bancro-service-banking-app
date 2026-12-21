import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { ReportsService } from './reports.service';
import { provideHttpClient, withInterceptorsFromDi, withXhr } from '@angular/common/http';

describe('Report account lookup metadata', () => {
  let http: HttpTestingController;
  let service: ReportsService;
  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [],
      providers: [ReportsService, provideHttpClient(withXhr(), withInterceptorsFromDi()), provideHttpClientTesting()],
    });
    http = TestBed.inject(HttpTestingController);
    service = TestBed.inject(ReportsService);
  });
  afterEach(() => http.verify());
  it('preserves IDs and code strings including leading zeroes', () => {
    service.getSelectOptions('Bancro27_00').subscribe((options) => {
      expect(options[0].id).toBe(42);
      expect(options[0].name).toBe('00420 · Ledger');
      expect(options[0].code).toBe('00420');
    });
    http
      .expectOne((request) => request.url === '/runreports/Bancro27_00')
      .flush({
        columnHeaders: [{ columnName: 'aid' }, { columnName: 'aname' }, { columnName: 'glCode' }],
        data: [{ row: [42, '00420 · Ledger', '00420'] }],
      });
  });
  it('keeps legacy two-column and unrelated metadata backward compatible', () => {
    service.getSelectOptions('Office').subscribe((options) => {
      expect(options[0].id).toBe(1);
      expect(options[0].name).toBe('Head Office');
      expect(options[0].code).toBeUndefined();
    });
    http.expectOne((request) => request.url === '/runreports/Office').flush({ data: [{ row: [1, 'Head Office'] }] });
  });
});
