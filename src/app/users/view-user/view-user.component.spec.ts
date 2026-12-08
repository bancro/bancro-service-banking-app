import { of, Subject, throwError } from 'rxjs';
import { ViewUserComponent } from './view-user.component';
describe('Native user profile actions', () => {
  let component: ViewUserComponent;
  let service: any;
  let dialog: any;
  let router: any;
  let response: Subject<any>;
  let permissions: string[];
  beforeEach(() => {
    permissions = ['UPDATE_USER', 'DELETE_USER'];
    response = new Subject();
    service = {
      deleteUser: jasmine.createSpy().and.returnValue(of({ resourceId: 77 })),
      changePassword: jasmine.createSpy().and.returnValue(of({ resourceId: 77 })),
    };
    router = { navigate: jasmine.createSpy() };
    dialog = { open: jasmine.createSpy().and.returnValue({ afterClosed: () => response, close: jasmine.createSpy() }) };
    component = new ViewUserComponent(
      service,
      { data: of({ user: { id: 77, username: 'test' } }) } as any,
      router,
      dialog,
      { getCredentials: () => ({ permissions }) } as any,
    );
  });
  afterEach(() => component.ngOnDestroy());
  it('dismissal and Cancel never change the user', () => {
    component.delete();
    response.next(undefined);
    component.changeUserPassword();
    response.next(undefined);
    expect(service.deleteUser).not.toHaveBeenCalled();
    expect(service.changePassword).not.toHaveBeenCalled();
  });
  it('hides and guards actions without permission', () => {
    permissions = [];
    component.delete();
    component.changeUserPassword();
    expect(dialog.open).not.toHaveBeenCalled();
  });
  it('prevents overlapping dialogs and guards mismatched confirmation', () => {
    component.changeUserPassword();
    component.changeUserPassword();
    expect(dialog.open).toHaveBeenCalledTimes(1);
    response.next({ password: 'one', repeatPassword: 'two' });
    expect(service.changePassword).not.toHaveBeenCalled();
  });
  it('sends only password fields and reports failure without navigating away', () => {
    service.changePassword.and.returnValue(throwError({ status: 400 }));
    component.changeUserPassword();
    response.next({ password: 'SyntheticOnly!42', repeatPassword: 'SyntheticOnly!42' });
    expect(service.changePassword).toHaveBeenCalledWith(77, {
      password: 'SyntheticOnly!42',
      repeatPassword: 'SyntheticOnly!42',
    });
    expect(component.error).toContain('not confirmed');
    expect(component.pending).toBe(false);
    expect(router.navigate).not.toHaveBeenCalled();
  });
  it('distinguishes approval from actual deletion', () => {
    service.deleteUser.and.returnValue(of({ commandId: 9 }));
    component.delete();
    response.next({ delete: true });
    expect(component.notice).toContain('approval');
    expect(router.navigate).not.toHaveBeenCalled();
  });
});
