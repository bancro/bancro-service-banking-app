import { CommonModule } from '@angular/common';
import { NO_ERRORS_SCHEMA } from '@angular/core';
import { ComponentFixture, TestBed, fakeAsync, tick } from '@angular/core/testing';
import { MatDialog } from '@angular/material/dialog';
import { Router } from '@angular/router';
import { Subject, of } from 'rxjs';
import { AuthenticationService } from 'app/core/authentication/authentication.service';
import { UserService } from 'app/self-service/users/user.service';
import { SettingsService } from 'app/settings/settings.service';
import { ProfileComponent } from './profile.component';

describe('Native signed-in profile', () => {
  let component: ProfileComponent;
  let fixture: ComponentFixture<ProfileComponent>;
  let auth: any;
  let service: any;
  let router: any;
  let dialog: any;
  let response: Subject<any>;
  let save: Subject<any>;
  beforeEach(async () => {
    response = new Subject();
    save = new Subject();
    auth = {
      getCredentials: () => ({
        userId: 42,
        username: 'local-profile-test',
        authenticated: true,
        officeName: 'Local office',
        permissions: ['READ_ROLE'],
        roles: [{ name: 'Teller', description: 'Local teller access' }],
      }),
      logout: jasmine.createSpy().and.returnValue(of(true)),
    };
    service = { changePassword: jasmine.createSpy().and.returnValue(save) };
    dialog = { open: jasmine.createSpy().and.returnValue({ afterClosed: () => response, close: jasmine.createSpy() }) };
    await TestBed.configureTestingModule({
      imports: [CommonModule],
      declarations: [ProfileComponent],
      providers: [
        { provide: AuthenticationService, useValue: auth },
        { provide: UserService, useValue: service },
        { provide: MatDialog, useValue: dialog },
        { provide: SettingsService, useValue: { language: { name: 'French' }, tenantIdentifier: 'local-test' } },
      ],
      schemas: [NO_ERRORS_SCHEMA],
    }).compileComponents();
    router = TestBed.inject(Router);
    spyOn(router, 'navigate').and.returnValue(Promise.resolve(true));
    fixture = TestBed.createComponent(ProfileComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });
  afterEach(() => fixture.destroy());
  it('shows real session identity, language and roles with native markup', () => {
    expect(fixture.nativeElement.textContent).toContain('local-profile-test');
    expect(fixture.nativeElement.textContent).toContain('French');
    expect(fixture.nativeElement.textContent).toContain('Local teller access');
    expect(fixture.nativeElement.querySelector('mat-card')).toBeNull();
    expect(fixture.nativeElement.querySelector('table')).toBeTruthy();
  });
  it('hides role administration without read access', () => {
    component.profileData.permissions = [];
    fixture.detectChanges();
    expect(component.canViewRoles).toBe(false);
    expect(fixture.nativeElement.textContent).not.toContain('Roles and permissions');
  });
  it('safely cancels the popup and prevents duplicate openings', () => {
    component.changeUserPassword();
    component.changeUserPassword();
    expect(dialog.open).toHaveBeenCalledTimes(1);
    response.next(undefined);
    expect(service.changePassword).not.toHaveBeenCalled();
    component.changeUserPassword();
    expect(dialog.open).toHaveBeenCalledTimes(2);
  });
  it('rejects mismatches and missing session identity', () => {
    component.changeUserPassword();
    response.next({ password: 'synthetic', repeatPassword: 'different' });
    expect(service.changePassword).not.toHaveBeenCalled();
    component.profileData = {};
    component.changeUserPassword();
    expect(dialog.open).toHaveBeenCalledTimes(1);
  });
  it('updates only the signed-in ID and signs out stale credentials after a confirmed save', () => {
    component.changeUserPassword();
    response.next({ password: 'synthetic-only', repeatPassword: 'synthetic-only' });
    expect(service.changePassword).toHaveBeenCalledWith(42, {
      password: 'synthetic-only',
      repeatPassword: 'synthetic-only',
    });
    component.changeUserPassword();
    expect(dialog.open).toHaveBeenCalledTimes(1);
    save.next({ resourceId: 42 });
    save.complete();
    expect(auth.logout).toHaveBeenCalledTimes(1);
    expect(router.navigate).toHaveBeenCalledWith(['/login']);
    expect(component.pending).toBe(false);
  });
  it('retains the session when a command is queued for approval', () => {
    component.changeUserPassword();
    response.next({ password: 'synthetic-only', repeatPassword: 'synthetic-only' });
    save.next({ commandId: 88 });
    save.complete();
    expect(component.notice).toContain('submitted for approval');
    expect(auth.logout).not.toHaveBeenCalled();
    expect(router.navigate).not.toHaveBeenCalled();
  });
  it('releases failed requests and shows a recovery message', () => {
    component.changeUserPassword();
    response.next({ password: 'synthetic-only', repeatPassword: 'synthetic-only' });
    save.error({ status: 400 });
    expect(component.pending).toBe(false);
    expect(component.error).toContain('password policy');
    expect(auth.logout).not.toHaveBeenCalled();
  });
  it('does not leave a stalled update permanently pending', fakeAsync(() => {
    component.changeUserPassword();
    response.next({ password: 'synthetic-only', repeatPassword: 'synthetic-only' });
    tick(30001);
    expect(component.pending).toBe(false);
    expect(component.error).toContain('not confirmed');
  }));
  it('unsubscribes the popup on destruction', () => {
    component.changeUserPassword();
    component.ngOnDestroy();
    response.next({ password: 'synthetic-only', repeatPassword: 'synthetic-only' });
    expect(service.changePassword).not.toHaveBeenCalled();
    expect(response.observers.length).toBe(0);
  });
});
