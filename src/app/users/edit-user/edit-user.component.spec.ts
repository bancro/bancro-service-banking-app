import { UntypedFormBuilder } from '@angular/forms';
import { BehaviorSubject, of, Subject, throwError } from 'rxjs';
import { EditUserComponent } from './edit-user.component';
describe('Native user editor', () => {
  let component: EditUserComponent;
  let service: any;
  let router: any;
  let permissions: string[];
  let data: BehaviorSubject<any>;
  let reply: Subject<any>;
  const user = {
    id: 77,
    username: 'synthetic',
    firstname: 'Test',
    lastname: 'User',
    officeId: 1,
    staff: { id: 3, displayName: 'Assigned staff' },
    selectedRoles: [{ id: 2, name: 'Existing' }],
  };
  beforeEach(() => {
    permissions = ['UPDATE_USER'];
    reply = new Subject();
    data = new BehaviorSubject({
      user,
      usersTemplate: { allowedOffices: [{ id: 1, name: 'Head Office' }], availableRoles: [] },
    });
    service = {
      getStaff: jasmine.createSpy().and.returnValue(of([])),
      editUser: jasmine.createSpy().and.returnValue(reply),
    };
    router = { navigate: jasmine.createSpy() };
    component = new EditUserComponent(new UntypedFormBuilder(), service, { data } as any, router, {
      getCredentials: () => ({ permissions }),
    } as any);
    component.ngOnInit();
  });
  afterEach(() => component.ngOnDestroy());
  it('preserves assigned roles and staff absent from selectable options', () => {
    expect(component.rolesData.map((x) => x.id)).toEqual([2]);
    expect(component.staffData.map((x) => x.id)).toEqual([3]);
    expect(component.editUserForm.value.roles).toEqual([2]);
    expect(component.editUserForm.pristine).toBe(true);
    component.submit();
    expect(service.editUser).not.toHaveBeenCalled();
  });
  it('submits only changed fields without dropping access and guards repeat saves', () => {
    const email = component.editUserForm.get('email');
    email.setValue('');
    email.markAsDirty();
    component.submit();
    component.submit();
    expect(service.editUser).toHaveBeenCalledTimes(1);
    expect(service.editUser).toHaveBeenCalledWith(77, { email: '' });
    expect(component.pending).toBe(true);
    reply.next({ resourceId: 77 });
    reply.complete();
    expect(router.navigate).toHaveBeenCalledWith(['/appusers', 77]);
    expect(component.pending).toBe(false);
  });
  it('guards permission and invalid names or missing roles', () => {
    component.toggleRole(2, false);
    component.submit();
    expect(service.editUser).not.toHaveBeenCalled();
    component.toggleRole(2, true);
    component.editUserForm.get('firstname').setValue('   ');
    component.submit();
    expect(service.editUser).not.toHaveBeenCalled();
    component.editUserForm.get('firstname').setValue('Test');
    permissions = [];
    component.submit();
    expect(service.editUser).not.toHaveBeenCalled();
  });
  it('cancels stale staff lookups and clears staff when changing office', () => {
    const old = new Subject();
    service.getStaff.and.returnValue(old);
    component.officeChanged(2);
    expect(component.editUserForm.value.staffId).toBeNull();
    service.getStaff.and.returnValue(of([{ id: 9 }]));
    component.officeChanged(3);
    expect(old.observers.length).toBe(0);
    expect(component.staffData).toEqual([{ id: 9 }]);
  });
  it('retains input after save errors and distinguishes maker-checker approval', () => {
    component.toggleRole(4, true);
    component.submit();
    reply.error({ status: 500 });
    expect(component.error).toContain('not confirmed');
    expect(component.editUserForm.value.roles).toEqual([2, 4]);
    expect(component.pending).toBe(false);
    service.editUser.and.returnValue(of({ commandId: 8 }));
    component.submit();
    expect(component.notice).toContain('approval');
    expect(router.navigate).not.toHaveBeenCalled();
  });
  it('blocks save on failed staff lookup and can recover', () => {
    service.getStaff.and.returnValue(throwError({ status: 500 }));
    component.officeChanged(2);
    component.submit();
    expect(service.editUser).not.toHaveBeenCalled();
    expect(component.staffError).toContain('Retry');
    service.getStaff.and.returnValue(of([]));
    component.officeChanged(2, false);
    expect(component.staffError).toBe('');
  });
  it('rebuilds the form when navigating to another user without leaking edits', () => {
    component.toggleRole(4, true);
    data.next({
      user: { ...user, id: 88, username: 'other', selectedRoles: [{ id: 5, name: 'Other' }] },
      usersTemplate: {},
    });
    expect(component.editUserForm.value.username).toBe('other');
    expect(component.editUserForm.value.roles).toEqual([5]);
    expect(component.editUserForm.pristine).toBe(true);
  });
});
