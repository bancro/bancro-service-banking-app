import { of, throwError, Subject } from 'rxjs';
import { OnboardingTermsComponent } from './onboarding-terms.component';
describe('Onboarding terms administration', () => {
  let c: OnboardingTermsComponent;
  let http: any;
  let auth: any;
  const policy = {
    revision: 1,
    version: 'v1',
    termsText: 'Synthetic terms for customer review.',
    privacyText: 'Synthetic privacy notice for customer review.',
    officeId: 1,
    enabled: true,
  };
  beforeEach(() => {
    http = jasmine.createSpyObj('http', ['get', 'put']);
    http.get.and.returnValue(of({ ...policy }));
    http.put.and.returnValue(new Subject());
    auth = { getCredentials: () => ({ permissions: ['READ_CONFIGURATION', 'UPDATE_CONFIGURATION'] }) };
    c = new OnboardingTermsComponent(http, auth);
    c.load();
  });
  it('requires read access', () => {
    http.get.calls.reset();
    auth.getCredentials = () => ({ permissions: [] as string[] });
    c.load();
    c.searchOffices();
    expect(http.get).not.toHaveBeenCalled();
  });
  it('prevents readonly publishing', () => {
    auth.getCredentials = () => ({ permissions: ['READ_CONFIGURATION'] });
    c.review();
    c.save();
    expect(c.preview).toBe(false);
    expect(http.put).not.toHaveBeenCalled();
  });
  it('requires a new version for changed text', () => {
    c.termsText += ' Updated';
    expect(c.valid).toBe(false);
    c.version = 'v2';
    expect(c.valid).toBe(true);
  });
  it('requires review and submits revision once', () => {
    c.save();
    expect(http.put).not.toHaveBeenCalled();
    c.review();
    c.save();
    expect(http.put.calls.mostRecent().args[1]).toEqual(policy);
    c.save();
    expect(http.put).toHaveBeenCalledTimes(1);
  });
  it('refuses changes after review', () => {
    c.review();
    c.enabled = false;
    c.save();
    expect(http.put).not.toHaveBeenCalled();
    expect(c.preview).toBe(false);
    c.review();
    c.save();
    expect(http.put.calls.mostRecent().args[1].enabled).toBe(false);
  });
  it('preserves draft and requires reload after uncertainty', () => {
    c.version = 'v2';
    http.put.and.returnValue(throwError(() => new Error('conflict')));
    c.review();
    c.save();
    c.useCurrent();
    expect(c.version).toBe('v2');
    c.review();
    c.save();
    expect(http.put).toHaveBeenCalledTimes(1);
    expect(c.uncertain).toBe(true);
    c.load();
    expect(c.version).toBe('v2');
    c.review();
    expect(c.uncertain).toBe(false);
  });
  it('updates publication on confirmed response', () => {
    http.put.and.returnValue(of({ ...policy, revision: 2, enabled: false }));
    c.enabled = false;
    c.review();
    c.save();
    expect(c.current.revision).toBe(2);
    expect(c.notice).toContain('withdrawn');
    expect(c.preview).toBe(false);
  });
});
