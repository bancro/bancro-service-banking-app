import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ActivatedRoute, Router } from '@angular/router';
import { of } from 'rxjs';
import { SettingsService } from 'app/settings/settings.service';
import { OriginalScheduleTabComponent } from './original-schedule-tab.component';

describe('OriginalScheduleTabComponent resolved account tab', () => {
  let fixture: ComponentFixture<OriginalScheduleTabComponent>;
  let model: any;
  let route: any;
  beforeEach(async () => {
    model = {
      originalSchedule: {
        periods: [
          {
            dueDate: [2026, 12, 7],
            principalDue: 123.45,
            principalLoanBalanceOutstanding: 100,
            interestOriginalDue: 5,
            feeChargesDue: 0,
            penaltyChargesDue: 0,
            totalOutstandingForPeriod: 128.45,
          },
        ],
        totalPrincipalExpected: 123.45,
        totalInterestCharged: 5,
        totalFeeChargesCharged: 0,
        totalPenaltyChargesCharged: 0,
        totalRepaymentExpected: 128.45,
      },
    };
    route = { parent: { data: of({ loanDetailsData: model }) } };
    await TestBed.configureTestingModule({
      declarations: [OriginalScheduleTabComponent],
      providers: [
        { provide: ActivatedRoute, useValue: route },
        { provide: SettingsService, useValue: { language: { code: 'en' }, decimals: 2, dateFormat: 'dd MMMM yyyy' } },
      ],
    }).compileComponents();
  });
  function render() {
    fixture = TestBed.createComponent(OriginalScheduleTabComponent);
    fixture.detectChanges();
  }
  it('renders populated data supplied by the parent account route', () => {
    render();
    expect(fixture.nativeElement.textContent).toContain('123.45');
  });
  it('renders an empty account section without a route or data error', () => {
    model.originalSchedule.periods = [];
    route.parent.data = of({ loanDetailsData: model });
    render();
    expect(fixture.nativeElement.querySelectorAll('tr.mat-row').length).toBe(0);
  });
});
