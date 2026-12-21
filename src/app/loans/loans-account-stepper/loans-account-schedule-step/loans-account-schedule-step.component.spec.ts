import { ActivatedRoute } from '@angular/router';
import { of } from 'rxjs';
import { SharedModule } from 'app/shared/shared.module';
import { RepaymentScheduleTabComponent } from 'app/loans/loans-view/repayment-schedule-tab/repayment-schedule-tab.component';
import { ComponentFixture, TestBed } from '@angular/core/testing';

import { LoansAccountScheduleStepComponent } from './loans-account-schedule-step.component';

describe('LoansAccountScheduleStepComponent', () => {
  let component: LoansAccountScheduleStepComponent;
  let fixture: ComponentFixture<LoansAccountScheduleStepComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [SharedModule],
      providers: [
        {
          provide: ActivatedRoute,
          useValue: {
            snapshot: { params: { loanId: 1 } },
            data: of({}),
            parent: {
              data: of({
                loanDetailsData: { currency: { code: 'NGN' }, repaymentSchedule: { periods: [], totalWaived: 0 } },
              }),
            },
          },
        },
      ],
      errorOnUnknownElements: true,
      errorOnUnknownProperties: true,
      declarations: [LoansAccountScheduleStepComponent, RepaymentScheduleTabComponent],
    }).compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(LoansAccountScheduleStepComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
