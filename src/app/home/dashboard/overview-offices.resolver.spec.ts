import { of, throwError } from 'rxjs';
import { OverviewOfficesResolver } from './overview-offices.resolver';

describe('Overview login office scope', () => {
  let http: any;
  let credentials: any;
  let resolver: OverviewOfficesResolver;
  beforeEach(() => {
    credentials = { officeId: 19, officeName: 'Checker branch', permissions: ['READ_BANCRO_PAYMENT'] };
    http = { get: jasmine.createSpy().and.returnValue(of([{ id: 19, name: 'Checker branch' }])) };
    resolver = new OverviewOfficesResolver(http, { getCredentials: () => credentials } as any);
  });
  it('allows a restricted checker to land on Overview without querying offices', () => {
    resolver.resolve().subscribe((rows) => expect(rows).toEqual([{ id: 19, name: 'Checker branch' }]));
    expect(http.get).not.toHaveBeenCalled();
  });
  it('loads authorised office options and falls back to the authenticated office if unavailable', () => {
    credentials.permissions = ['READ_OFFICE'];
    http.get.and.returnValue(throwError({ status: 503 }));
    resolver.resolve().subscribe((rows) => expect(rows).toEqual([{ id: 19, name: 'Checker branch' }]));
    expect(http.get).toHaveBeenCalled();
  });
  it('never invents Head Office when there is no authenticated office', () => {
    credentials = undefined;
    resolver.resolve().subscribe((rows) => expect(rows).toEqual([]));
    expect(http.get).not.toHaveBeenCalled();
  });
});
