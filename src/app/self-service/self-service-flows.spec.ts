import { CommonModule } from '@angular/common';
import { TestBed, fakeAsync, tick } from '@angular/core/testing';
import { FormBuilder, ReactiveFormsModule } from '@angular/forms';
import { ActivatedRoute, convertToParamMap } from '@angular/router';
import { RouterTestingModule } from '@angular/router/testing';
import { of, Subject, NEVER, throwError } from 'rxjs';
import { AuthenticationService } from 'app/core/authentication/authentication.service';
import { HasPermissionDirective } from 'app/directives/has-permission/has-permission.directive';
import { UsersService } from 'app/users/users.service';
import { ClientsService } from 'app/clients/clients.service';
import { CreateUserComponent } from './users/create-user/create-user.component';
import { EditUserComponent } from './users/edit-user/edit-user.component';
import { UsersComponent } from './users/users.component';
import { ViewUserResolver } from './users/view-user/view-user.resolver';

const template = {
  allowedOffices: [{ id: 1, name: 'Test office' }],
  selfServiceRoles: [{ id: 9, name: 'Customer' }],
  availableRoles: [{ id: 1, name: 'Administrator' }],
};
const user = {
  id: 42,
  isSelfServiceUser: true,
  username: 'customer42',
  firstname: 'Test',
  lastname: 'Person',
  email: 'customer42@example.test',
  officeId: 1,
  selectedRoles: [{ id: 9, name: 'Customer' }],
  clients: [{ id: 7, displayName: 'Test Person' }],
};
const route = (editing = false): any => ({
  snapshot: { data: { usersTemplate: template, user: editing ? user : null, editorMode: editing ? 'edit' : 'create' } },
});
const validCreate = (component: CreateUserComponent) => {
  component.form.get('sendPasswordToEmail').setValue(false);
  component.form.patchValue({
    username: 'newcustomer',
    firstname: 'Test',
    lastname: 'Person',
    email: 'new@example.test',
    officeId: 1,
    roles: [9],
    password: 'Test-only-123',
    repeatPassword: 'Test-only-123',
  });
  component.addClient({ id: 7, displayName: 'Test Person' });
};

describe('Self-service user selection', () => {
  it('resolves the selected route ID instead of the administrator record', () => {
    const api = { getUser: jasmine.createSpy().and.returnValue(of(user)) };
    let result: any;
    new ViewUserResolver(api as any)
      .resolve({ paramMap: convertToParamMap({ id: '42' }) } as any)
      .subscribe((value) => (result = value));
    expect(api.getUser).toHaveBeenCalledWith('42');
    expect(result.id).toBe(42);
  });
  it('does not show an administrator or make requests for invalid identifiers', () => {
    const api = { getUser: jasmine.createSpy().and.returnValue(of({ id: 1, isSelfServiceUser: false })) };
    const resolver = new ViewUserResolver(api as any);
    for (const id of ['', '-1', '1/edit', 'abc']) {
      resolver.resolve({ paramMap: convertToParamMap({ id }) } as any).subscribe((value) => expect(value).toBeNull());
    }
    expect(api.getUser).not.toHaveBeenCalled();
    resolver
      .resolve({ paramMap: convertToParamMap({ id: '1' }) } as any)
      .subscribe((value) => expect(value).toBeNull());
  });
  it('uses real API name and staff fields, excludes staff logins and leaves response objects unchanged', () => {
    const input = [
      { ...user, staff: { displayName: 'Test Officer' } },
      { id: 1, firstname: 'Admin', isSelfServiceUser: false },
    ];
    const before = JSON.stringify(input);
    const component = new UsersComponent({ snapshot: { data: { users: input } } } as any);
    component.ngOnInit();
    expect(component.dataSource.data.length).toBe(1);
    expect(component.dataSource.data[0].name).toBe('Test Person');
    expect(component.dataSource.data[0].staffName).toBe('Test Officer');
    component.applyFilter(' test person ');
    expect(component.dataSource.filteredData.length).toBe(1);
    expect(JSON.stringify(input)).toBe(before);
    component.dataSource.disconnect();
  });
  it('returns filtering to the first page', () => {
    const component = new UsersComponent({ snapshot: { data: { users: [] } } } as any);
    const firstPage = jasmine.createSpy();
    component.dataSource = { filter: '', paginator: { firstPage } } as any;
    component.applyFilter(' TEST ');
    expect(component.dataSource.filter).toBe('test');
    expect(firstPage).toHaveBeenCalledTimes(1);
  });
});

describe('Self-service user editor', () => {
  let component: CreateUserComponent;
  let api: any;
  let router: any;
  let search: any;
  beforeEach(() => {
    api = {
      createUser: jasmine.createSpy().and.returnValue(of({ resourceId: 55 })),
      editUser: jasmine.createSpy().and.returnValue(of({ resourceId: 42 })),
    };
    router = { navigate: jasmine.createSpy() };
    search = { findAccountPartyClients: jasmine.createSpy() };
    component = new CreateUserComponent(new FormBuilder(), route(), router, api, search);
  });
  afterEach(() => component.ngOnDestroy());
  it('sends generated welcome credentials for a reviewed customer account', () => {
    validCreate(component);
    component.form.get('sendPasswordToEmail').setValue(true);
    component.review();
    component.submit();
    const payload = api.createUser.calls.mostRecent().args[0];
    expect(payload.sendPasswordToEmail).toBe(true);
    expect(payload.password).toBeUndefined();
    expect(payload.repeatPassword).toBeUndefined();
    expect(payload.clients).toEqual([7]);
  });
  it('requires a valid recipient when customer welcome email is selected', () => {
    validCreate(component);
    component.form.get('sendPasswordToEmail').setValue(true);
    component.form.get('email').setValue('');
    component.review();
    component.submit();
    expect(component.reviewing).toBe(false);
    expect(api.createUser).not.toHaveBeenCalled();
  });
  it('requires a matching password, selected customer and permitted customer role before review', () => {
    validCreate(component);
    component.form.patchValue({ repeatPassword: 'different' });
    component.review();
    expect(component.reviewing).toBe(false);
    component.form.patchValue({ repeatPassword: 'Test-only-123', roles: [1] });
    component.review();
    expect(component.reviewing).toBe(false);
    component.form.patchValue({ roles: [9] });
    component.removeClient(7);
    component.review();
    expect(component.reviewing).toBe(false);
    component.addClient({ id: 7 });
    component.review();
    expect(component.reviewing).toBe(true);
    expect(component.roles.map((role) => role.id)).toEqual([9]);
  });
  it('never falls back to administrator roles when no customer roles exist', () => {
    const data = route();
    data.snapshot.data.usersTemplate = { ...template, selfServiceRoles: [] };
    const empty = new CreateUserComponent(new FormBuilder(), data, router, api, search);
    validCreate(empty);
    empty.review();
    empty.submit();
    expect(empty.valid).toBe(false);
    expect(api.createUser).not.toHaveBeenCalled();
    empty.ngOnDestroy();
  });
  it('deduplicates linked clients, rejects malformed IDs and freezes access selections during review', () => {
    validCreate(component);
    component.addClient({ id: 7 });
    component.addClient({ id: -1 });
    component.addClient({ id: '8' });
    expect(component.selectedClients.map((client) => client.id)).toEqual([7]);
    component.review();
    component.addClient({ id: 8 });
    component.removeClient(7);
    component.toggleRole(9, false);
    expect(component.selectedClients.map((client) => client.id)).toEqual([7]);
    expect(component.form.value.roles).toEqual([9]);
  });
  it('submits the reviewed customer-specific payload once and clears passwords after success', () => {
    const response = new Subject<any>();
    api.createUser.and.returnValue(response);
    validCreate(component);
    component.submit();
    expect(api.createUser).not.toHaveBeenCalled();
    component.review();
    component.submit();
    component.submit();
    expect(api.createUser).toHaveBeenCalledTimes(1);
    expect(api.createUser.calls.mostRecent().args[0]).toEqual({
      username: 'newcustomer',
      firstname: 'Test',
      lastname: 'Person',
      email: 'new@example.test',
      officeId: 1,
      roles: [9],
      clients: [7],
      isSelfServiceUser: true,
      sendPasswordToEmail: false,
      password: 'Test-only-123',
      repeatPassword: 'Test-only-123',
    });
    response.next({ resourceId: 55 });
    response.complete();
    expect(router.navigate).toHaveBeenCalledWith(['/self-service/users/view', 55]);
    expect(component.form.value.password).toBeNull();
    expect(component.saving).toBe(false);
  });
  it('edits the selected user without sending passwords or inventing staff assignments', () => {
    const edit = new EditUserComponent(new FormBuilder(), route(true), router, api, search);
    edit.form.patchValue({ lastname: 'Updated' });
    edit.review();
    edit.submit();
    expect(api.editUser.calls.mostRecent().args[0]).toBe('42');
    const payload = api.editUser.calls.mostRecent().args[1];
    expect(payload.lastname).toBe('Updated');
    expect(payload.password).toBeUndefined();
    expect(payload.staffId).toBeUndefined();
    expect(user.lastname).toBe('Person');
    expect(edit.cancelRoute).toEqual(['/self-service/users/view', 42]);
    edit.ngOnDestroy();
  });
  it('retains fields and access selections after rejection and allows a successful retry', () => {
    api.createUser.and.returnValue(
      throwError({ status: 400, error: { errors: [{ defaultUserMessage: 'Username is already in use.' }] } }),
    );
    validCreate(component);
    component.review();
    component.submit();
    expect(component.saveError).toContain('Username is already in use.');
    expect(component.saving).toBe(false);
    expect(component.form.value.username).toBe('newcustomer');
    expect(component.selectedClients[0].id).toBe(7);
    expect(router.navigate).not.toHaveBeenCalled();
    api.createUser.and.returnValue(of({ resourceId: 55 }));
    component.submit();
    expect(router.navigate).toHaveBeenCalled();
  });
  it('handles pending maker-checker responses without opening a nonexistent user or resubmitting', () => {
    api.createUser.and.returnValue(of({ commandId: 71 }));
    validCreate(component);
    component.review();
    component.submit();
    component.submit();
    expect(component.accepted).toBe(true);
    expect(component.successMessage).toContain('accepted for review');
    expect(router.navigate).not.toHaveBeenCalled();
    expect(api.createUser).toHaveBeenCalledTimes(1);
  });
  it('clears busy state after a timeout and asks for an outcome check before retry', fakeAsync(() => {
    api.createUser.and.returnValue(NEVER);
    validCreate(component);
    component.review();
    component.submit();
    tick(60001);
    expect(component.saving).toBe(false);
    expect(component.saveError).toContain('Check the record or transaction history');
  }));
  it('cancels stale customer lookups when the search changes', () => {
    const first = new Subject<any>();
    const second = new Subject<any>();
    search.findAccountPartyClients.and.returnValues(first, second);
    component.searchChanged('7');
    component.searchClients();
    component.searchChanged('Test');
    component.searchClients();
    first.next({ clients: [{ id: 7 }], hasMore: false });
    expect(component.clientResults).toEqual([]);
    second.next({ clients: [{ id: 8 }], hasMore: true });
    second.complete();
    expect(component.clientResults[0].id).toBe(8);
    expect(component.hasMore).toBe(true);
    expect(component.searching).toBe(false);
  });
  it('distinguishes lookup failure from an empty result', () => {
    search.findAccountPartyClients.and.returnValue(throwError({ status: 503 }));
    component.searchChanged('Test');
    component.searchClients();
    expect(component.searchError).toContain('unavailable');
    expect(component.searched).toBe(false);
    search.findAccountPartyClients.and.returnValue(of({ clients: [], hasMore: false }));
    component.searchClients();
    expect(component.searchError).toBe('');
    expect(component.searched).toBe(true);
  });
});

describe('Self-service editor form rendering', () => {
  let permissions: string[];
  beforeEach(async () => {
    permissions = ['CREATE_USER'];
    await TestBed.configureTestingModule({
      imports: [CommonModule, ReactiveFormsModule, RouterTestingModule],
      declarations: [CreateUserComponent, HasPermissionDirective],
      providers: [
        { provide: ActivatedRoute, useValue: route() },
        { provide: UsersService, useValue: { createUser: jasmine.createSpy(), editUser: jasmine.createSpy() } },
        { provide: ClientsService, useValue: { findAccountPartyClients: () => of({ clients: [], hasMore: false }) } },
        { provide: AuthenticationService, useValue: { getCredentials: () => ({ permissions }) } },
      ],
    }).compileComponents();
  });
  it('renders required fields, roles and the review step using the actual template', () => {
    const fixture = TestBed.createComponent(CreateUserComponent);
    fixture.detectChanges();
    expect(fixture.nativeElement.querySelectorAll('input[type=password]').length).toBe(0);
    expect(fixture.nativeElement.textContent).toContain('Customer');
    expect(fixture.nativeElement.textContent).not.toContain('Administrator');
    validCreate(fixture.componentInstance);
    fixture.detectChanges();
    fixture.nativeElement.querySelector('.user-form-actions .bc-button-primary').click();
    fixture.detectChanges();
    expect(fixture.nativeElement.textContent).toContain('Review access');
    expect(fixture.nativeElement.querySelector('fieldset').disabled).toBe(true);
    fixture.destroy();
  });
  it('does not show a save action to a read-only user', () => {
    permissions = ['ALL_FUNCTIONS_READ'];
    const fixture = TestBed.createComponent(CreateUserComponent);
    fixture.detectChanges();
    expect(fixture.nativeElement.querySelector('.user-form-actions .bc-button-primary')).toBeNull();
    fixture.destroy();
  });
});
