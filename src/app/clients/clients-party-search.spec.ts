import { TestBed } from '@angular/core/testing';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { ClientsService } from './clients.service';
import { BANCRO_INLINE_ERRORS } from '../core/http/inline-error-context';
import { provideHttpClient, withInterceptorsFromDi, withXhr } from '@angular/common/http';

describe('Account party client lookup', () => {
  let service: ClientsService;
  let http: HttpTestingController;
  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [],
      providers: [provideHttpClient(withXhr(), withInterceptorsFromDi()), provideHttpClientTesting()],
    });
    service = TestBed.inject(ClientsService);
    http = TestBed.inject(HttpTestingController);
  });
  afterEach(() => http.verify());
  it('prioritizes the exact numeric ID and removes duplicate text results', () => {
    let result: any;
    service.findAccountPartyClients(' 17 ').subscribe((data) => (result = data));
    const exact = http.expectOne('/clients/17');
    expect(exact.request.context.get(BANCRO_INLINE_ERRORS)).toBe(true);
    exact.flush({ id: 17, displayName: 'Ada', accountNo: '000017', officeName: 'Lagos' });
    const search = http.expectOne('/v2/clients/search');
    expect(search.request.body).toEqual({ request: { text: '17' }, page: 0, size: 10 });
    search.flush({
      content: [
        { id: 18, displayName: 'Kemi', accountNumber: '170018' },
        { id: 17, displayName: 'Ada' },
      ],
      totalElements: 2,
    });
    expect(result.clients.map((client: any) => client.id)).toEqual([17, 18]);
    expect(result.clients[0].accountNumber).toBe('000017');
    expect(result.hasMore).toBe(false);
  });
  it('searches a name without making a numeric lookup', () => {
    service.findAccountPartyClients('Ada').subscribe();
    http.expectOne('/v2/clients/search').flush({ content: [], totalElements: 0 });
    http.expectNone((request) => request.method === 'GET');
  });
  for (const status of [403, 404]) {
    it('does not expose an inaccessible or missing exact record: ' + status, () => {
      let result: any;
      service.findAccountPartyClients('17').subscribe((data) => (result = data));
      http.expectOne('/clients/17').flush({}, { status, statusText: 'Unavailable' });
      http.expectOne('/v2/clients/search').flush({ content: [], totalElements: 0 });
      expect(result.clients).toEqual([]);
    });
  }
  it('bounds results and indicates when a narrower search is needed', () => {
    let result: any;
    service.findAccountPartyClients('Ada').subscribe((data) => (result = data));
    http
      .expectOne('/v2/clients/search')
      .flush({ content: Array.from({ length: 10 }, (_, i) => ({ id: i + 1 })), totalElements: 50 });
    expect(result.clients.length).toBe(10);
    expect(result.hasMore).toBe(true);
  });
  it('surfaces server failure rather than treating it as no matches', () => {
    let failure: any;
    service.findAccountPartyClients('17').subscribe({ error: (error) => (failure = error) });
    const search = http.expectOne('/v2/clients/search');
    http.expectOne('/clients/17').flush({}, { status: 500, statusText: 'Server error' });
    expect(search.cancelled).toBe(true);
    expect(failure.status).toBe(500);
  });
  it('makes no request for blank input', () => {
    let result: any;
    service.findAccountPartyClients('  ').subscribe((data) => (result = data));
    expect(result.clients).toEqual([]);
    http.expectNone(() => true);
  });
});
