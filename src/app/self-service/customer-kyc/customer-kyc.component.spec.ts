import { of, Subject, throwError } from 'rxjs';
import { CustomerKycComponent } from './customer-kyc.component';
describe('Customer KYC review', () => {
  let http: any, auth: any, component: CustomerKycComponent;
  beforeEach(() => {
    http = jasmine.createSpyObj('HttpClient', ['get', 'post']);
    auth = { getCredentials: () => ({ permissions: ['READ_CLIENT', 'UPDATE_CLIENT_CHECKER'] }) };
    component = new CustomerKycComponent(http, auth);
  });
  afterEach(() => component.ngOnDestroy());
  function load() {
    http.get.and.returnValue(of({ revision: 0, status: 'NOT_VALIDATED' }));
    component.select({ id: 7, displayName: 'Synthetic customer', accountNo: '00000007' });
    component.validUntil = '2027-12-19';
    component.evidenceReference = 'synthetic-review';
    component.reviewNote = 'Synthetic KYC reviewed';
  }
  it('requires read permission before lookup', () => {
    auth.getCredentials = () => ({ permissions: [] as string[] });
    component.query = 'Synthetic';
    component.search();
    expect(http.get).not.toHaveBeenCalled();
  });
  it('requires checker permission to decide', () => {
    load();
    auth.getCredentials = () => ({ permissions: ['READ_CLIENT'] });
    component.save('VALIDATED');
    expect(http.post).not.toHaveBeenCalled();
  });
  it('sends current revision and explicit review evidence', () => {
    load();
    http.post.and.returnValue(of({ revision: 1, status: 'VALIDATED' }));
    component.save('VALIDATED');
    expect(http.post.calls.mostRecent().args[1]).toEqual({
      revision: 0,
      status: 'VALIDATED',
      validUntil: '2027-12-19',
      evidenceReference: 'synthetic-review',
      reviewNote: 'Synthetic KYC reviewed',
    });
    expect(component.decision.revision).toBe(1);
    expect(component.notice).toContain('recorded');
  });
  it('preserves inputs and requires reload after an uncertain save', () => {
    load();
    http.post.and.returnValue(throwError(() => new Error('timeout')));
    component.save('VALIDATED');
    expect(component.reviewNote).toBe('Synthetic KYC reviewed');
    expect(component.evidenceReference).toBe('synthetic-review');
    expect(component.reloadRequired).toBe(true);
    component.save('VALIDATED');
    expect(http.post).toHaveBeenCalledTimes(1);
  });
  it('does not switch customer during a pending decision', () => {
    load();
    http.post.and.returnValue(new Subject());
    component.save('VALIDATED');
    component.select({ id: 8 });
    expect(component.customer.id).toBe(7);
  });
  it('ignores an outdated customer lookup result', () => {
    const old = new Subject();
    http.get.and.returnValues(old, of({ revision: 2, status: 'VALIDATED' }));
    component.select({ id: 7 });
    component.select({ id: 8 });
    old.next({ revision: 1, status: 'REVOKED' });
    expect(component.customer.id).toBe(8);
    expect(component.decision.revision).toBe(2);
  });
  it('revocation uses its own explicit decision', () => {
    load();
    http.post.and.returnValue(of({ revision: 1, status: 'REVOKED' }));
    component.save('REVOKED');
    expect(http.post.calls.mostRecent().args[1].status).toBe('REVOKED');
    expect(component.notice).toContain('revoked');
  });
  it('requires evidence reference and a meaningful note', () => {
    load();
    component.reviewNote = 'short';
    expect(component.canSave).toBeFalsy();
    component.reviewNote = 'Synthetic reviewed';
    component.evidenceReference = ' ';
    expect(component.canSave).toBeFalsy();
  });
});
