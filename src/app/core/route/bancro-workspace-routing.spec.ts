import { fakeAsync, TestBed, tick } from '@angular/core/testing';
import { Router } from '@angular/router';
import { RouterTestingModule } from '@angular/router/testing';
import { AuthenticationService } from '../authentication/authentication.service';
import { AuthenticationGuard } from '../authentication/authentication.guard';
import { ShellComponent } from '../shell/shell.component';
import { OperationsRoutingModule } from '../../operations/operations-routing.module';
import { ReconciliationRoutingModule } from '../../reconciliation/reconciliation-routing.module';

describe('Operational workspace shell routing', () => {
  let router: Router;
  let authenticated: boolean;
  let logout: jasmine.Spy;

  beforeEach(() => {
    authenticated = true;
    logout = jasmine.createSpy('logout');
    TestBed.configureTestingModule({
      imports: [
        RouterTestingModule.withRoutes([{ path: 'login', children: [] }]),
        OperationsRoutingModule,
        ReconciliationRoutingModule,
      ],
      providers: [
        AuthenticationGuard,
        {
          provide: AuthenticationService,
          useValue: { isAuthenticated: () => authenticated, logout },
        },
      ],
    });
    router = TestBed.inject(Router);
  });

  for (const path of ['operations', 'reconciliation']) {
    it(`keeps /${path} inside the shared shell on direct navigation`, fakeAsync(() => {
      router.navigateByUrl('/' + path);
      tick();
      const shell = router.routerState.snapshot.root.firstChild;
      expect(shell.component).toBe(ShellComponent);
      expect(shell.firstChild.url[0].path).toBe(path);
      expect(shell.firstChild.data.breadcrumb).toBeTruthy();
    }));

    it(`rejects unauthenticated direct access to /${path}`, fakeAsync(() => {
      authenticated = false;
      router.navigateByUrl('/' + path);
      tick();
      expect(logout).toHaveBeenCalled();
      expect(router.url).toBe('/login?returnUrl=%2F' + path);
    }));
  }
});
