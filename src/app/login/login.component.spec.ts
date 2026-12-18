import { Subject } from 'rxjs';
import { convertToParamMap } from '@angular/router';
import { LoginComponent } from './login.component';

describe('LoginComponent authentication navigation', () => {
  let component: LoginComponent;
  let alerts: Subject<any>;
  let router: any;
  let route: any;
  let credentials: any;
  beforeEach(() => {
    alerts = new Subject<any>();
    router = { navigate: jasmine.createSpy('navigate'), navigateByUrl: jasmine.createSpy('navigateByUrl') };
    route = { snapshot: { queryParamMap: convertToParamMap({}) } };
    credentials = { permissions: ['ALL_FUNCTIONS'] };
    component = new LoginComponent(
      { alertEvent: alerts } as any,
      router,
      { getCredentials: () => credentials } as any,
      route,
    );
    component.ngOnInit();
  });
  afterEach(() => component.ngOnDestroy());
  it('keeps the standard Overview landing route for an ordinary administrator login', () => {
    alerts.next({ type: 'Authentication Success' });
    expect(router.navigate).toHaveBeenCalledWith(['/'], { replaceUrl: true });
  });
  it('keeps the teller workstation landing route for a teller login', () => {
    credentials.permissions = ['READ_BANCRO_TELLER_WORKSTATION'];
    alerts.next({ type: 'Authentication Success' });
    expect(router.navigate).toHaveBeenCalledWith(['/teller-workstation'], { replaceUrl: true });
  });
  it('resumes the selected internal form only after successful authentication', () => {
    const destination = '/clients/3/actions/Create%20Self%20Service%20User';
    route.snapshot.queryParamMap = convertToParamMap({ returnUrl: destination });
    alerts.next({ type: 'Two Factor Authentication Required' });
    expect(component.twoFactorAuthenticationRequired).toBe(true);
    expect(router.navigateByUrl).not.toHaveBeenCalled();
    alerts.next({ type: 'Authentication Success' });
    expect(router.navigateByUrl).toHaveBeenCalledWith(destination, { replaceUrl: true });
    expect(component.twoFactorAuthenticationRequired).toBe(false);
  });
  it('does not resume a form after a cancelled or expired-password challenge', () => {
    route.snapshot.queryParamMap = convertToParamMap({ returnUrl: '/clients/3/documents' });
    alerts.next({ type: 'Password Expired' });
    expect(component.resetPassword).toBe(true);
    alerts.next({ type: 'Login Challenge Cancelled' });
    expect(component.resetPassword).toBe(false);
    expect(router.navigateByUrl).not.toHaveBeenCalled();
    expect(router.navigate).not.toHaveBeenCalled();
  });
  ['https://example.test', '//example.test', '/\\example.test', '/login?returnUrl=/clients', '/clients\n'].forEach(
    (value) => {
      it('ignores an unsafe or recursive return destination: ' + JSON.stringify(value), () => {
        route.snapshot.queryParamMap = convertToParamMap({ returnUrl: value });
        alerts.next({ type: 'Authentication Success' });
        expect(router.navigateByUrl).not.toHaveBeenCalled();
        expect(router.navigate).toHaveBeenCalledWith(['/'], { replaceUrl: true });
      });
    },
  );
});
