import { TestBed } from '@angular/core/testing';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { AccountLookupService } from './account-lookup.service';
import { BANCRO_INLINE_ERRORS } from '../../core/http/inline-error-context';
import { provideHttpClient, withInterceptorsFromDi, withXhr } from '@angular/common/http';

describe('Account lookup API contract', () => {
  it('uses bounded server paging and the correct permission-specific endpoint', () => {
    TestBed.configureTestingModule({
      imports: [],
      providers: [provideHttpClient(withXhr(), withInterceptorsFromDi()), provideHttpClientTesting()],
    });
    const service = TestBed.inject(AccountLookupService);
    const http = TestBed.inject(HttpTestingController);
    for (const teller of [false, true]) {
      service.search('000001', 10, teller).subscribe();
      const request = http.expectOne(
        (req) => req.url === (teller ? '/bancro/teller/accounts/search' : '/bancro/accounts/search'),
      );
      expect(request.request.params.get('query')).toBe('000001');
      expect(request.request.params.get('offset')).toBe('10');
      expect(request.request.params.get('limit')).toBe('5');
      expect(request.request.context.get(BANCRO_INLINE_ERRORS)).toBe(true);
      request.flush({ pageItems: [], totalFilteredRecords: 0 });
    }
    service.search('', 5, false, true).subscribe();
    const refs = http.expectOne((req) => req.url === '/bancro/accounts/references');
    expect(refs.request.params.get('query')).toBe('');
    expect(refs.request.params.get('offset')).toBe('5');
    expect(refs.request.params.get('limit')).toBe('5');
    refs.flush({ pageItems: [], totalFilteredRecords: 0 });
    http.verify();
  });
});
