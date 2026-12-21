import { Component, ChangeDetectionStrategy } from '@angular/core';
import { Location } from '@angular/common';
import { TestBed } from '@angular/core/testing';
import { Router } from '@angular/router';
import { RouterTestingModule } from '@angular/router/testing';
import { fallbackRoutes } from '../app-routing.module';
import { savingsRoutes } from '../savings/savings-routing.module';
import { ShellComponent } from '../core/shell/shell.component';
import { AuthenticationGuard } from '../core/authentication/authentication.guard';
import { NotFoundComponent } from './not-found.component';

@Component({
  template: '<router-outlet></router-outlet>',
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: false,
})
class TestHostComponent {}
@Component({
  template: '<nav>Workspace navigation</nav><router-outlet></router-outlet>',
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: false,
})
class TestShellComponent {}
@Component({
  template: '<h1>Account transactions</h1>',
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: false,
})
class TestTransactionsComponent {}

describe('Workbook savings address and unknown-page navigation', () => {
  let router: Router;
  let guard: any;
  let fixture: any;
  beforeEach(async () => {
    guard = { canActivate: jasmine.createSpy().and.returnValue(true) };
    const account = savingsRoutes[0].children.find((route) => route.path === ':savingAccountId');
    const generalAlias = account.children.find((route) => route.path === 'general');
    await TestBed.configureTestingModule({
      declarations: [TestHostComponent, TestShellComponent, TestTransactionsComponent, NotFoundComponent],
      imports: [
        RouterTestingModule.withRoutes([
          {
            path: 'clients/:clientId/savings-accounts/:savingAccountId',
            children: [generalAlias, { path: 'transactions', component: TestTransactionsComponent }],
          },
          // Isolate route matching/authorization from the shell's unrelated HTTP dependencies.
          // The actual configured shell identity is asserted below; visual validation is separate.
          { ...fallbackRoutes[0], component: TestShellComponent },
        ]),
      ],
      providers: [{ provide: AuthenticationGuard, useValue: guard }],
    }).compileComponents();
    router = TestBed.inject(Router);
    fixture = TestBed.createComponent(TestHostComponent);
    fixture.detectChanges();
  });
  it('redirects the general alias within the same customer and savings account', async () => {
    await fixture.ngZone.run(() => router.navigateByUrl('/clients/1116/savings-accounts/63/general?source=bookmark'));
    fixture.detectChanges();
    expect(router.url).toBe('/clients/1116/savings-accounts/63/transactions?source=bookmark');
    expect(fixture.nativeElement.textContent).toContain('Account transactions');
  });
  it('keeps unknown addresses under the authenticated shell and provides recovery links', async () => {
    expect(fallbackRoutes[0].component).toBe(ShellComponent);
    await fixture.ngZone.run(() => router.navigateByUrl('/clients/1116/savings-accounts/63/missing-page'));
    fixture.detectChanges();
    expect(guard.canActivate).toHaveBeenCalled();
    expect(fixture.nativeElement.querySelector('nav')).not.toBeNull();
    expect(fixture.nativeElement.querySelector('h1').textContent).toBe('Page not found');
    expect(fixture.nativeElement.querySelector('a').getAttribute('href')).toContain('/dashboard');
    const location = TestBed.inject(Location);
    spyOn(location, 'back');
    fixture.nativeElement.querySelector('button').click();
    expect(location.back).toHaveBeenCalled();
    expect(fixture.nativeElement.querySelector('[mat-raised-button]')).toBeNull();
  });
  it('does not bypass authentication through an unknown URL', async () => {
    guard.canActivate.and.returnValue(false);
    expect(await fixture.ngZone.run(() => router.navigateByUrl('/unavailable-page'))).toBe(false);
    fixture.detectChanges();
    expect(fixture.nativeElement.querySelector('.not-found-container')).toBeNull();
  });
});
