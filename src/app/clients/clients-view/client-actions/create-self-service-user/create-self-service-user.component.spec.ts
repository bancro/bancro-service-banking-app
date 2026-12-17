import { CommonModule } from '@angular/common';
import { TestBed } from '@angular/core/testing';
import { FormBuilder, ReactiveFormsModule } from '@angular/forms';
import { ActivatedRoute, convertToParamMap } from '@angular/router';
import { RouterTestingModule } from '@angular/router/testing';
import { of, Subject, throwError } from 'rxjs';
import { AuthenticationService } from 'app/core/authentication/authentication.service';
import { HasPermissionDirective } from 'app/directives/has-permission/has-permission.directive';
import { ClientsService } from 'app/clients/clients.service';
import { UsersService } from 'app/users/users.service';
import { ClientActionsResolver } from 'app/clients/common-resolvers/client-actions.resolver';
import { CreateSelfServiceUserComponent } from './create-self-service-user.component';

const client = { id: 72, firstname: 'Local', lastname: 'Customer', officeId: 3, displayName: 'Local Customer' };
const template = {
  allowedOffices: [{ id: 3, name: 'Test office' }],
  selfServiceRoles: [{ id: 77, name: 'Customer access' }],
  availableRoles: [{ id: 2, name: 'Staff role' }],
};
const route = (data = template): any => ({
  snapshot: {
    data: {
      clientActionData: {
        selfServiceSetup: { client, usersTemplate: data },
      },
    },
  },
});
const fill = (component: CreateSelfServiceUserComponent) => {
  component.form.get('sendPasswordToEmail').setValue(false);
  component.form.patchValue({
    username: 'localcustomer',
    password: 'Mock-only-123',
    repeatPassword: 'Mock-only-123',
    roles: [77],
  });
};

describe('Customer action access editor', () => {
  let component: CreateSelfServiceUserComponent;
  let api: any;
  beforeEach(() => {
    api = { createUser: jasmine.createSpy().and.returnValue(new Subject()) };
    component = new CreateSelfServiceUserComponent(
      new FormBuilder(),
      route(),
      { navigate: jasmine.createSpy() } as any,
      api,
      {} as any,
    );
  });
  afterEach(() => component.ngOnDestroy());
  it('loads the selected customer and permitted role template together', () => {
    const clients = { getClientData: jasmine.createSpy().and.returnValue(of(client)) };
    const users = { getUsersTemplate: jasmine.createSpy().and.returnValue(of(template)) };
    const resolver = new ClientActionsResolver(clients as any, {} as any, users as any);
    resolver
      .resolve({ paramMap: convertToParamMap({ name: 'Create Self Service User', clientId: '72' }) } as any)
      .subscribe((value) => expect(value).toEqual({ selfServiceSetup: { client, usersTemplate: template } }));
    expect(clients.getClientData).toHaveBeenCalledWith('72');
    expect(users.getUsersTemplate).toHaveBeenCalledTimes(1);
  });
  it('prefills name, office and linked customer without choosing a role silently', () => {
    expect(component.form.value.firstname).toBe('Local');
    expect(component.form.value.officeId).toBe(3);
    expect(component.selectedClients).toEqual([client]);
    expect(component.form.value.roles).toEqual([]);
    expect(component.cancelRoute).toEqual(['/clients', 72, 'general']);
    expect(component.valid).toBe(false);
  });
  it('uses the selected configured role rather than hard-coded role 2', () => {
    fill(component);
    component.review();
    component.submit();
    component.submit();
    expect(api.createUser).toHaveBeenCalledTimes(1);
    const payload = api.createUser.calls.mostRecent().args[0];
    expect(payload.roles).toEqual([77]);
    expect(payload.clients).toEqual([72]);
    expect(payload.officeId).toBe(3);
    expect(payload.isSelfServiceUser).toBe(true);
    expect(payload.passwordNeverExpires).toBeUndefined();
    expect(payload.staffId).toBeUndefined();
  });
  it('blocks unknown roles, offices and mismatched passwords', () => {
    fill(component);
    component.form.patchValue({ roles: [2] });
    expect(component.valid).toBe(false);
    component.form.patchValue({ roles: [77], officeId: 99 });
    expect(component.valid).toBe(false);
    component.form.patchValue({ officeId: 3, repeatPassword: 'different' });
    expect(component.valid).toBe(false);
    component.review();
    component.submit();
    expect(api.createUser).not.toHaveBeenCalled();
  });
  it('retains the customer and form after a server rejection', () => {
    api.createUser.and.returnValue(throwError({ status: 400, error: { defaultUserMessage: 'Duplicate username' } }));
    fill(component);
    component.review();
    component.submit();
    expect(component.saveError).toContain('Duplicate username');
    expect(component.saving).toBe(false);
    expect(component.selectedClients).toEqual([client]);
    expect(component.form.value.username).toBe('localcustomer');
  });
});

describe('Customer action shared form', () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [CommonModule, ReactiveFormsModule, RouterTestingModule],
      declarations: [CreateSelfServiceUserComponent, HasPermissionDirective],
      providers: [
        { provide: ActivatedRoute, useValue: route() },
        { provide: UsersService, useValue: { createUser: jasmine.createSpy() } },
        { provide: ClientsService, useValue: {} },
        { provide: AuthenticationService, useValue: { getCredentials: () => ({ permissions: ['CREATE_USER'] }) } },
      ],
    }).compileComponents();
  });
  it('renders the common editor, reviews the draft and returns to editing', () => {
    const fixture = TestBed.createComponent(CreateSelfServiceUserComponent);
    fixture.detectChanges();
    expect(fixture.nativeElement.textContent).toContain('Local Customer');
    expect(fixture.nativeElement.textContent).toContain('Customer access');
    expect(fixture.nativeElement.querySelector('mat-form-field')).toBeNull();
    fill(fixture.componentInstance);
    fixture.detectChanges();
    fixture.nativeElement.querySelector('.user-form-actions .bc-button-primary').click();
    fixture.detectChanges();
    expect(fixture.nativeElement.querySelector('fieldset').disabled).toBe(true);
    fixture.nativeElement.querySelector('.user-form-actions button.bc-button-secondary').click();
    fixture.detectChanges();
    expect(fixture.nativeElement.querySelector('fieldset').disabled).toBe(false);
    expect(fixture.componentInstance.form.value.firstname).toBe('Local');
    fixture.destroy();
  });
});
