import { UntypedFormBuilder } from '@angular/forms';
import { of, Subject, throwError } from 'rxjs';
import { CreateUserComponent } from './create-user.component';
describe('User welcome email creation', () => {
  let component: CreateUserComponent;
  let api: any;
  let router: any;
  let response: Subject<any>;
  beforeEach(() => {
    response = new Subject();
    api = {
      createUser: jasmine.createSpy().and.returnValue(response),
      getStaff: jasmine.createSpy().and.returnValue(of([])),
    };
    router = { navigate: jasmine.createSpy() };
    const route: any = {
      data: of({
        usersTemplate: { allowedOffices: [{ id: 1, name: 'Test' }], availableRoles: [{ id: 2, name: 'Teller' }] },
      }),
    };
    component = new CreateUserComponent(
      new UntypedFormBuilder(),
      api,
      route,
      router,
      {} as any,
      { showUsersForm: false } as any,
      {} as any,
    );
    component.ngOnInit();
  });
  afterEach(() => component.ngOnDestroy());
  const fill = (c: CreateUserComponent) =>
    c.userForm.patchValue({
      username: 'qa-user',
      email: 'local@example.test',
      firstname: 'Test',
      lastname: 'User',
      officeId: 1,
      roles: [2],
    });
  it('defaults to welcome email and requires a valid recipient', () => {
    expect(component.userForm.value.sendPasswordToEmail).toBe(true);
    expect(component.userForm.contains('password')).toBe(false);
    fill(component);
    component.userForm.patchValue({ email: 'invalid' });
    component.submit();
    expect(api.createUser).not.toHaveBeenCalled();
  });
  it('requests generated credentials without exposing or supplying a password', () => {
    fill(component);
    component.submit();
    component.submit();
    expect(api.createUser).toHaveBeenCalledTimes(1);
    const payload = api.createUser.calls.mostRecent().args[0];
    expect(payload.sendPasswordToEmail).toBe(true);
    expect(payload.password).toBeUndefined();
    expect(payload.repeatPassword).toBeUndefined();
    expect(payload.staffId).toBeUndefined();
    response.next({ resourceId: 22 });
    response.complete();
    expect(router.navigate).toHaveBeenCalled();
    expect(component.pending).toBe(false);
  });
  it('allows explicit manual delivery only with matching passwords', () => {
    fill(component);
    component.userForm.get('sendPasswordToEmail').setValue(false);
    component.userForm.patchValue({ email: '', password: 'Test-Only123', repeatPassword: 'different' });
    component.submit();
    expect(api.createUser).not.toHaveBeenCalled();
    component.userForm.patchValue({ repeatPassword: 'Test-Only123' });
    component.submit();
    expect(api.createUser).toHaveBeenCalledTimes(1);
  });
  it('does not claim creation or email delivery when approval is pending', () => {
    fill(component);
    component.submit();
    response.next({ commandId: 44 });
    response.complete();
    expect(router.navigate).not.toHaveBeenCalled();
    expect(component.notice).toContain('review');
    component.submit();
    expect(api.createUser).toHaveBeenCalledTimes(1);
  });
  it('keeps user details after failure', () => {
    api.createUser.and.returnValue(throwError({ status: 400 }));
    fill(component);
    component.submit();
    expect(component.error).toContain('Administration / Create user');
    expect(component.pending).toBe(false);
    expect(component.userForm.value.username).toBe('qa-user');
  });
  it('clears staff when the office changes', () => {
    component.userForm.patchValue({ staffId: 23 });
    component.userForm.get('officeId').setValue(1);
    expect(component.userForm.value.staffId).toBe('');
  });
});
