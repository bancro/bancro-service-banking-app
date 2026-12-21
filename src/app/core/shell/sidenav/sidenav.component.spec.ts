import { Component, NgZone, ChangeDetectionStrategy } from '@angular/core';
import { ComponentFixture, TestBed, waitForAsync } from '@angular/core/testing';
import { Router } from '@angular/router';
import { RouterTestingModule } from '@angular/router/testing';
import { AuthenticationService } from '../../authentication/authentication.service';
import { SharedModule } from '../../../shared/shared.module';
import { SidenavComponent } from './sidenav.component';

@Component({
  template: '',
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: false,
})
class NavigationTargetComponent {}

describe('Native grouped sidebar navigation', () => {
  let fixture: ComponentFixture<SidenavComponent>;
  let router: Router;
  beforeEach(waitForAsync(() => {
    localStorage.setItem('mifosXLocation', '[]');
    TestBed.configureTestingModule({
      declarations: [SidenavComponent, NavigationTargetComponent],
      imports: [SharedModule, RouterTestingModule.withRoutes([{ path: '**', component: NavigationTargetComponent }])],
      providers: [
        {
          provide: AuthenticationService,
          useValue: {
            getCredentials: () => ({
              username: 'test-user',
              officeName: 'Test office',
              permissions: ['ALL_FUNCTIONS'],
            }),
          },
        },
      ],
      errorOnUnknownElements: true,
      errorOnUnknownProperties: true,
    }).compileComponents();
  }));
  beforeEach(() => {
    fixture = TestBed.createComponent(SidenavComponent);
    router = TestBed.inject(Router);
    fixture.detectChanges();
  });

  it('keeps workspace destinations visible and places a selected section directly below its toggle', () => {
    const page: HTMLElement = fixture.nativeElement;
    expect(page.querySelector('a[href="/dashboard"]')).toBeTruthy();
    expect(page.querySelector('a[href="/dashboard"]').getAttribute('aria-label')).toBe('Overview');
    expect(page.querySelector('a[href="/dashboard"] use').getAttribute('href')).toContain('#i-grid');
    expect(page.querySelector('a[href="/home"] use').getAttribute('href')).toContain('#i-home');
    (page.querySelector('button[aria-controls="nav-teller"]') as HTMLButtonElement).click();
    fixture.detectChanges();
    const branch: HTMLElement = page.querySelector('#nav-teller');
    expect(branch.previousElementSibling.getAttribute('aria-expanded')).toBe('true');
    expect(branch.querySelector('a[href="/teller-workstation"]')).toBeTruthy();
    expect(page.querySelectorAll('.nav-group-links').length).toBe(1);
    expect(page.querySelector('button[aria-label="Sign out"]')).toBeTruthy();
  });

  it('opens the active route group and preserves all report categories and rendition', async () => {
    await TestBed.inject(NgZone).run(() => router.navigateByUrl('/reports/Loan'));
    fixture.detectChanges();
    await fixture.whenStable();
    fixture.detectChanges();
    const page: HTMLElement = fixture.nativeElement;
    expect(fixture.componentInstance.activeSection).toBe('reports');
    expect(page.querySelector('#nav-reports a[href="/cbn-credit-return"]')).toBeTruthy();
    expect(page.querySelector('#nav-reports a[href="/reports/Loan"]').classList.contains('is-active')).toBe(true);
    expect(page.querySelectorAll('#nav-reports a').length).toBe(8);
  });

  it('requests shell expansion when a collapsed section is selected', () => {
    fixture.componentInstance.sidenavCollapsed = true;
    fixture.detectChanges();
    const expand = jasmine.createSpy('expand');
    fixture.componentInstance.expandNavigation.subscribe(expand);
    (fixture.nativeElement.querySelector('button[aria-controls="nav-customer"]') as HTMLButtonElement).click();
    expect(expand).toHaveBeenCalledTimes(1);
    expect(fixture.componentInstance.openSection).toBe('customer');
  });
  it('places every submenu immediately beneath its own parent with icon labels', () => {
    for (const item of fixture.componentInstance.visibleNavigation.filter((entry) => !!entry.children)) {
      fixture.componentInstance.selectSection(item.id);
      fixture.detectChanges();
      const submenu: HTMLElement = fixture.nativeElement.querySelector('#nav-' + item.id);
      expect(submenu.previousElementSibling.getAttribute('aria-controls')).toBe('nav-' + item.id);
      expect(submenu.querySelectorAll('a').length).toBe(item.children.length);
      expect(submenu.querySelectorAll('a mifosx-bancro-icon').length).toBe(item.children.length);
    }
  });

  it('hides protected links and empty groups without granting permissions', () => {
    fixture.destroy();
    spyOn(TestBed.inject(AuthenticationService), 'getCredentials').and.returnValue({
      username: 'restricted',
      permissions: [],
    } as any);
    fixture = TestBed.createComponent(SidenavComponent);
    fixture.detectChanges();
    const items = fixture.componentInstance.visibleNavigation;
    expect(items.map((item) => item.id)).toEqual(['dashboard', 'home']);
  });

  it('preserves read-all permissions while hiding financial write actions', () => {
    fixture.destroy();
    spyOn(TestBed.inject(AuthenticationService), 'getCredentials').and.returnValue({
      username: 'read-only',
      permissions: ['ALL_FUNCTIONS_READ'],
    } as any);
    fixture = TestBed.createComponent(SidenavComponent);
    fixture.detectChanges();
    const items = fixture.componentInstance.visibleNavigation;
    expect(items.some((item) => item.id === 'teller')).toBe(true);
    const accounting = items.find((item) => item.id === 'accounting');
    expect(accounting.children.some((item) => item.id === 'journal-search')).toBe(true);
    expect(accounting.children.some((item) => item.id === 'frequent-postings')).toBe(false);
  });

  it('shows a teller only their workstation and hides all empty administrative groups', () => {
    fixture.destroy();
    spyOn(TestBed.inject(AuthenticationService), 'getCredentials').and.returnValue({
      username: 'teller',
      permissions: [
        'READ_BANCRO_TELLER_WORKSTATION',
        'READ_BANCRO_TELLER_CONTROL',
        'READ_SAVINGSACCOUNT',
        'CREATE_BANCRO_TELLER_CONTROL',
      ],
    } as any);
    fixture = TestBed.createComponent(SidenavComponent);
    fixture.detectChanges();
    const items = fixture.componentInstance.visibleNavigation;
    expect(items.map((item) => item.id)).toEqual(['dashboard', 'home', 'teller']);
    expect(items.find((item) => item.id === 'teller').children.map((item) => item.id)).toEqual(['teller-workstation']);
    const page: HTMLElement = fixture.nativeElement;
    expect(page.querySelector('button[aria-controls="nav-operations"]')).toBeNull();
    expect(page.querySelector('button[aria-controls="nav-customer"]')).toBeNull();
  });

  it('shows the account application inbox to an independent savings checker', () => {
    fixture.destroy();
    spyOn(TestBed.inject(AuthenticationService), 'getCredentials').and.returnValue({
      username: 'savings-checker',
      permissions: ['READ_SAVINGSACCOUNT', 'CREATE_SAVINGSACCOUNT_CHECKER'],
    } as any);
    fixture = TestBed.createComponent(SidenavComponent);
    fixture.detectChanges();
    const section = fixture.componentInstance.visibleNavigation.find((item) => item.id === 'self-service');
    expect(section).toBeTruthy();
    expect(section.children.map((item) => item.id)).toEqual(['self-service-account-applications']);
  });

  it('retains permitted customer, reporting and catalogue pages without exposing other children', () => {
    fixture.destroy();
    spyOn(TestBed.inject(AuthenticationService), 'getCredentials').and.returnValue({
      username: 'limited',
      permissions: ['READ_CLIENT', 'READ_REPORT', 'READ_TAXGROUP'],
    } as any);
    fixture = TestBed.createComponent(SidenavComponent);
    fixture.detectChanges();
    const items = fixture.componentInstance.visibleNavigation;
    expect(items.find((item) => item.id === 'customer').children.map((item) => item.id)).toEqual(['clients']);
    expect(items.find((item) => item.id === 'reports').children.some((item) => item.id === 'all-reports')).toBe(true);
    expect(items.find((item) => item.id === 'reports').children.some((item) => item.id === 'rendition')).toBe(false);
    expect(items.find((item) => item.id === 'products').children.map((item) => item.id)).toEqual(['products-home']);
    expect(items.some((item) => item.id === 'operations')).toBe(false);
  });

  it('emits selection so the shell can close the mobile drawer', () => {
    const selected = jasmine.createSpy('selected');
    fixture.componentInstance.navigationSelected.subscribe(selected);
    (fixture.nativeElement.querySelector('a[href="/dashboard"]') as HTMLElement).click();
    expect(selected).toHaveBeenCalledTimes(1);
  });
});
