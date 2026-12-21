import { ComponentFixture, TestBed, waitForAsync } from '@angular/core/testing';
import { Subject } from 'rxjs';
import { AuthenticationService } from '../../core/authentication/authentication.service';
import { TwoFactorAuthenticationComponent } from '../two-factor-authentication/two-factor-authentication.component';
import { LoginFormComponent } from './login-form.component';

describe('Native Bancro sign-in controls', () => {
  let fixture: ComponentFixture<LoginFormComponent>;
  let request: Subject<any>;
  let authentication: any;

  beforeEach(waitForAsync(() => {
    request = new Subject<any>();
    authentication = { login: jasmine.createSpy('login').and.returnValue(request), hasPendingChallenge: () => false };
    TestBed.configureTestingModule({
      declarations: [LoginFormComponent, TwoFactorAuthenticationComponent],
      providers: [{ provide: AuthenticationService, useValue: authentication }],
      errorOnUnknownElements: true,
      errorOnUnknownProperties: true,
    }).compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(LoginFormComponent);
    fixture.detectChanges();
  });

  afterEach(() => request.complete());

  it('uses native labelled fields, a keyboard-operable password toggle and a real help message', () => {
    const page: HTMLElement = fixture.nativeElement;
    expect(page.querySelector('mat-form-field, mat-spinner')).toBeNull();
    const password: HTMLInputElement = page.querySelector('#login-password');
    (page.querySelector('button[aria-label="Show password"]') as HTMLButtonElement).click();
    fixture.detectChanges();
    expect(password.type).toBe('text');
    (page.querySelector('button[aria-label="Hide password"]') as HTMLButtonElement).click();
    fixture.detectChanges();
    expect(password.type).toBe('password');
    (page.querySelector('.login-help') as HTMLButtonElement).click();
    fixture.detectChanges();
    expect(page.querySelector('.password-help').textContent).toContain('Bancro administrator');
  });

  it('retains required validation and blocks a second sign-in request while busy', () => {
    const component = fixture.componentInstance;
    component.login();
    expect(authentication.login).not.toHaveBeenCalled();
    component.loginForm.setValue({ username: 'test-user', password: 'test-only-password', remember: false });
    component.login();
    component.login();
    fixture.detectChanges();
    expect(authentication.login).toHaveBeenCalledTimes(1);
    expect((fixture.nativeElement.querySelector('button[type="submit"]') as HTMLButtonElement).disabled).toBe(true);
    request.complete();
    expect(component.loading).toBe(false);
    expect(component.loginForm.controls.password.value).toBeNull();
  });
});
