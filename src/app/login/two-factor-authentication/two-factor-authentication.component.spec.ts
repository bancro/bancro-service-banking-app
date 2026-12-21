import { ComponentFixture, TestBed, waitForAsync } from '@angular/core/testing';
import { of } from 'rxjs';
import { AuthenticationService } from '../../core/authentication/authentication.service';
import { TwoFactorAuthenticationComponent } from './two-factor-authentication.component';

describe('TwoFactorAuthenticationComponent', () => {
  let component: TwoFactorAuthenticationComponent;
  let fixture: ComponentFixture<TwoFactorAuthenticationComponent>;
  let authentication: any;

  beforeEach(waitForAsync(() => {
    authentication = {
      getPendingUsername: () => 'test-user',
      getMfaStatus: () => of({ mfaConfigured: true, mfaEnabled: true, mfaSetupRequired: false, mfaRequired: true }),
      completeMfaSetup: jasmine.createSpy('completeMfaSetup').and.returnValue(true),
    };
    TestBed.configureTestingModule({
      declarations: [TwoFactorAuthenticationComponent],
      providers: [{ provide: AuthenticationService, useValue: authentication }],
    }).compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(TwoFactorAuthenticationComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  afterEach(() => fixture.destroy());

  it('renders the verification form for the pending account', () => {
    expect(fixture.nativeElement.textContent).toContain('test-user');
    expect(fixture.nativeElement.querySelector('#mfa-code')).toBeTruthy();
  });

  for (const width of [280, 462]) {
    it(`keeps the Continue label and arrow on one centered row at ${width}px`, () => {
      fixture.nativeElement.style.width = `${width}px`;
      component.recoveryCodes = ['TEST00-TEST00-TEST00-TEST00'];
      fixture.detectChanges();
      const content = fixture.nativeElement.querySelector('.mfa-primary .mfa-button-content');
      const label = content.querySelector('span').getBoundingClientRect();
      const icon = content.querySelector('svg').getBoundingClientRect();
      const button = content.closest('button').getBoundingClientRect();
      expect(Math.abs(label.top + label.height / 2 - icon.top - icon.height / 2)).toBeLessThan(2);
      expect(icon.left).toBeGreaterThan(label.right);
      expect(icon.right).toBeLessThan(button.right);
      expect(button.height).toBeLessThanOrEqual(56);
    });
  }

  it('requires saved-code acknowledgement before continuing', () => {
    component.recoveryCodes = ['TEST00-TEST00-TEST00-TEST00'];
    fixture.detectChanges();
    const button = fixture.nativeElement.querySelector('.mfa-primary .mfa-button-content').closest('button');
    expect(button.disabled).toBe(true);
    button.click();
    expect(authentication.completeMfaSetup).not.toHaveBeenCalled();
    component.savedCodes = true;
    fixture.detectChanges();
    button.click();
    expect(authentication.completeMfaSetup).toHaveBeenCalledTimes(1);
  });

  it('uses the approved neutral card and violet emblem for authenticator verification', () => {
    expect(getComputedStyle(fixture.nativeElement.querySelector('.mfa-card')).backgroundColor).toBe(
      'rgb(255, 255, 255)',
    );
    expect(getComputedStyle(fixture.nativeElement.querySelector('.mfa-emblem')).backgroundColor).toBe(
      'rgb(117, 73, 232)',
    );
    const verify: HTMLButtonElement = fixture.nativeElement.querySelector('button[type="submit"]');
    expect(verify.disabled).toBe(true);
    expect(verify.querySelector('mifosx-bancro-icon svg use')).toBeTruthy();
    expect(verify.classList.contains('bc-button')).toBe(true);
    expect(verify.hasAttribute('mat-flat-button')).toBe(false);
    expect(fixture.nativeElement.querySelector('mat-spinner')).toBeNull();
  });

  for (const state of ['verification', 'setup', 'recovery']) {
    it(`gives every visible ${state} action an icon and a label`, () => {
      if (state === 'setup') {
        component.status.mfaConfigured = false;
      } else if (state === 'recovery') {
        component.recoveryCodes = ['TEST00-TEST00-TEST00-TEST00'];
      }
      fixture.detectChanges();
      const buttons: HTMLButtonElement[] = Array.from(fixture.nativeElement.querySelectorAll('.mfa-card button'));
      expect(buttons.length).toBeGreaterThan(1);
      buttons.forEach((button) => {
        expect(button.textContent.trim()).toBeTruthy();
        expect(button.querySelector('mifosx-bancro-icon svg use, svg')).toBeTruthy();
      });
    });
  }
});
