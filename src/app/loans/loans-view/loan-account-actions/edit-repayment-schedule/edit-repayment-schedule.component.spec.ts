import { ActivatedRoute } from '@angular/router';
import { of } from 'rxjs';
import { SharedModule } from 'app/shared/shared.module';
import { RepaymentScheduleTabComponent } from 'app/loans/loans-view/repayment-schedule-tab/repayment-schedule-tab.component';
import { ComponentFixture, TestBed } from '@angular/core/testing';

import { EditRepaymentScheduleComponent } from './edit-repayment-schedule.component';

describe('EditRepaymentScheduleComponent', () => {
  let component: EditRepaymentScheduleComponent;
  let fixture: ComponentFixture<EditRepaymentScheduleComponent>;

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
      declarations: [EditRepaymentScheduleComponent, RepaymentScheduleTabComponent],
    }).compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(EditRepaymentScheduleComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
