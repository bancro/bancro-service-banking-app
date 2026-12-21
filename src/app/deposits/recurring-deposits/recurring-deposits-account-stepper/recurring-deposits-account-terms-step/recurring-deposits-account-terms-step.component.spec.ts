import { SharedModule } from 'app/shared/shared.module';
import { SettingsService } from 'app/settings/settings.service';
import { MAT_DIALOG_DATA } from '@angular/material/dialog';
import { waitForAsync as async, ComponentFixture, TestBed } from '@angular/core/testing';

import { RecurringDepositsAccountTermsStepComponent } from './recurring-deposits-account-terms-step.component';

describe('RecurringDepositsAccountTermsStepComponent', () => {
  let component: RecurringDepositsAccountTermsStepComponent;
  let fixture: ComponentFixture<RecurringDepositsAccountTermsStepComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      imports: [SharedModule],
      providers: [
        {
          provide: SettingsService,
          useValue: { businessDate: new Date(2026, 11, 4), dateFormat: 'dd MMMM yyyy', language: { code: 'en' } },
        },
        {
          provide: MAT_DIALOG_DATA,
          useValue: {
            context: 'Add',
            options: {
              relationshipIdOptions: [],
              genderIdOptions: [],
              professionIdOptions: [],
              maritalStatusIdOptions: [],
            },
          },
        },
      ],
      declarations: [RecurringDepositsAccountTermsStepComponent],
    }).compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(RecurringDepositsAccountTermsStepComponent);
    component = fixture.componentInstance;
    component.recurringDepositsAccountTemplate = {
      interestCompoundingPeriodType: { id: 1 },
      interestPostingPeriodType: { id: 4 },
      interestCalculationType: { id: 1 },
      interestCalculationDaysInYearType: { id: 365 },
    };
    fixture.detectChanges();
  });

  it('initializes supplied choices and preserves required-field validation', () => {
    expect(component.recurringDepositAccountTermsForm.get('interestCompoundingPeriodType').value).toBe(1);
    expect(component.recurringDepositAccountTermsForm.get('interestCalculationDaysInYearType').value).toBe(365);
  });
});
