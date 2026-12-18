import { AuthenticationGuard } from './authentication.guard';

describe('AuthenticationGuard navigation', () => {
  let guard: AuthenticationGuard;
  let router: any;
  let authentication: any;
  beforeEach(() => {
    router = { navigate: jasmine.createSpy('navigate') };
    authentication = {
      isAuthenticated: jasmine.createSpy('authenticated').and.returnValue(false),
      logout: jasmine.createSpy('logout'),
    };
    guard = new AuthenticationGuard(router, authentication);
  });
  it('allows authenticated navigation without replacing the destination', () => {
    authentication.isAuthenticated.and.returnValue(true);
    expect(guard.canActivate(undefined, { url: '/clients/3/documents' } as any)).toBe(true);
    expect(router.navigate).not.toHaveBeenCalled();
    expect(authentication.logout).not.toHaveBeenCalled();
  });
  it('preserves the internal destination while requiring a new sign-in', () => {
    expect(guard.canActivate(undefined, { url: '/clients/3/documents' } as any)).toBe(false);
    expect(authentication.logout).toHaveBeenCalled();
    expect(router.navigate).toHaveBeenCalledWith(['/login'], {
      replaceUrl: true,
      queryParams: { returnUrl: '/clients/3/documents' },
    });
  });
  it('can require sign-in without a saved destination', () => {
    expect(guard.canActivate()).toBe(false);
    expect(router.navigate).toHaveBeenCalledWith(['/login'], { replaceUrl: true, queryParams: undefined });
  });
});
