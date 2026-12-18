import { ComponentFixture, TestBed } from '@angular/core/testing';
import { Router } from '@angular/router';
import { of } from 'rxjs';
import { ToolbarComponent } from './toolbar.component';
import { SharedModule } from '../../../shared/shared.module';
import { AuthenticationService } from '../../authentication/authentication.service';
import { NotificationsService } from '../../../notifications/notifications.service';

describe('ToolbarComponent shared native header', () => {
  let component: ToolbarComponent;
  let fixture: ComponentFixture<ToolbarComponent>;
  let authentication: any;
  beforeEach(async () => {
    authentication = {
      getCredentials: () => ({ staffDisplayName: 'Ada Okafor', officeName: 'Lagos branch' }),
      isAuthenticated: () => true,
      logout: jasmine.createSpy('logout').and.returnValue(of(null)),
    };
    await TestBed.configureTestingModule({
      declarations: [ToolbarComponent],
      imports: [SharedModule],
      providers: [
        { provide: AuthenticationService, useValue: authentication },
        {
          provide: NotificationsService,
          useValue: { getNotifications: () => of({ pageItems: [] }), updateNotifications: () => of({}) },
        },
      ],
    }).compileComponents();
    fixture = TestBed.createComponent(ToolbarComponent);
    component = fixture.componentInstance;
    component.sidenav = { toggle: jasmine.createSpy('toggle') } as any;
    fixture.detectChanges();
  });
  it('renders the signed-in identity with native search and no Material header controls', () => {
    expect(fixture.nativeElement.querySelector('.welcome-copy').textContent).toContain('Ada Okafor');
    expect(fixture.nativeElement.querySelector('.welcome-copy').textContent).toContain('Lagos branch');
    expect(fixture.nativeElement.querySelector('.user-avatar').textContent.trim()).toBe('AO');
    expect(fixture.nativeElement.querySelector('form[role="search"] input')).toBeTruthy();
    expect(
      fixture.nativeElement.querySelector('mat-toolbar, mat-select, mat-form-field, [mat-icon-button]'),
    ).toBeNull();
  });
  it('opens mobile navigation and emits explicit collapsed/expanded states', () => {
    spyOn(component.collapse, 'emit');
    fixture.nativeElement.querySelector('.mobile-menu-button').click();
    expect(component.sidenav.toggle).toHaveBeenCalled();
    component.toggleSidenavCollapse(true);
    component.toggleSidenavCollapse(false);
    component.toggleSidenavCollapse(false);
    expect(component.sidenavCollapsed).toBe(false);
    expect(component.collapse.emit).toHaveBeenCalledWith(false);
  });
  it('exposes all account actions and language selection and restores focus on Escape', () => {
    const trigger: HTMLButtonElement = fixture.nativeElement.querySelector('.user-menu-trigger');
    trigger.click();
    fixture.detectChanges();
    expect(trigger.getAttribute('aria-expanded')).toBe('true');
    expect(fixture.nativeElement.querySelectorAll('.account-panel nav a').length).toBe(2);
    expect(fixture.nativeElement.querySelector('.account-panel select[aria-label="Language"]')).toBeTruthy();
    const panel = fixture.nativeElement.querySelector('.toolbar-account');
    panel.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
    fixture.detectChanges();
    expect(fixture.nativeElement.querySelector('.account-panel')).toBeNull();
    expect(document.activeElement).toBe(trigger);
  });
  it('closes the account panel when clicking outside it', () => {
    fixture.nativeElement.querySelector('.user-menu-trigger').click();
    fixture.detectChanges();
    fixture.nativeElement.querySelector('.welcome-copy').click();
    fixture.detectChanges();
    expect(component.accountMenuOpen).toBe(false);
  });
  it('signs out through authentication and returns to login', () => {
    const router = TestBed.inject(Router);
    spyOn(router, 'navigate').and.returnValue(Promise.resolve(true));
    fixture.nativeElement.querySelector('.user-menu-trigger').click();
    fixture.detectChanges();
    fixture.nativeElement.querySelector('#logout').click();
    expect(authentication.logout).toHaveBeenCalledTimes(1);
    expect(router.navigate).toHaveBeenCalledWith(['/login'], { replaceUrl: true });
  });
});
