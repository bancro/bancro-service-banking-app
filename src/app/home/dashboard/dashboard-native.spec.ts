import { ComponentFixture, TestBed, waitForAsync } from '@angular/core/testing';
import { ActivatedRoute, Router } from '@angular/router';
import { of, throwError } from 'rxjs';
import { AuthenticationService } from '../../core/authentication/authentication.service';
import { HomeModule } from '../home.module';
import { HomeService } from '../home.service';
import { DashboardComponent } from './dashboard.component';

describe('Native Bancro overview', () => {
  let fixture: ComponentFixture<DashboardComponent>;

  beforeEach(waitForAsync(() => {
    const unavailable = () => throwError({ status: 404 });
    TestBed.configureTestingModule({
      imports: [HomeModule],
      providers: [
        { provide: AuthenticationService, useValue: { getCredentials: () => ({ permissions: ['ALL_FUNCTIONS'] }) } },
        {
          provide: ActivatedRoute,
          deps: [Router],
          useFactory: (router: Router) => ({
            snapshot: router.routerState.snapshot.root,
            data: of({ offices: [{ id: 1, name: 'Head Office' }] }),
          }),
        },
        {
          provide: HomeService,
          useValue: {
            getTotalClients: () => of({ totalElements: 350 }),
            getCollectedAmount: unavailable,
            getDisbursedAmount: unavailable,
            getClientTrendsByDay: unavailable,
            getLoanTrendsByDay: unavailable,
            getClientTrendsByWeek: unavailable,
            getLoanTrendsByWeek: unavailable,
            getClientTrendsByMonth: unavailable,
            getLoanTrendsByMonth: unavailable,
          },
        },
      ],
      errorOnUnknownElements: true,
      errorOnUnknownProperties: true,
    }).compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(DashboardComponent);
    fixture.detectChanges();
  });

  it('renders three summary cards and native controls without Material card/select shells', () => {
    const page: HTMLElement = fixture.nativeElement;
    expect(page.querySelectorAll('.metric-tile').length).toBe(3);
    expect(page.querySelector('.metric-blue').textContent).toContain('350');
    expect(page.querySelector('mat-card, mat-form-field, mat-select, mat-button-toggle-group')).toBeNull();
    expect(page.querySelectorAll('select.bc-select').length).toBe(3);
    page
      .querySelectorAll('button')
      .forEach((button) => expect(button.querySelector('mifosx-bancro-icon svg use, .bc-spinner')).toBeTruthy());
  });

  it('shows unavailable states instead of blank charts or fabricated zero amounts', () => {
    const page: HTMLElement = fixture.nativeElement;
    expect(page.querySelector('.metric-pink').textContent).toContain('Unavailable');
    expect(page.querySelector('.metric-lime').textContent).toContain('Unavailable');
    expect(page.querySelector('.overview-notice').textContent).toContain('Some report data is unavailable');
    expect(page.querySelectorAll('.widget-state').length).toBe(3);
    expect(page.querySelector('.metric-lime').textContent).not.toContain('0.00');
  });
});
