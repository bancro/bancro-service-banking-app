import { ComponentFixture, TestBed, waitForAsync } from '@angular/core/testing';
import { RecurringDepositProductTermsStepComponent } from './recurring-deposit-product-terms-step.component';

describe('RecurringDepositProductTermsStepComponent', () => {
  let component: RecurringDepositProductTermsStepComponent;
  let fixture: ComponentFixture<RecurringDepositProductTermsStepComponent>;

  beforeEach(waitForAsync(() => {
    TestBed.configureTestingModule({ declarations: [RecurringDepositProductTermsStepComponent] }).compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(RecurringDepositProductTermsStepComponent);
    component = fixture.componentInstance;
    component.recurringDepositProductsTemplate = {
      interestCompoundingPeriodType: { id: 1, value: 'Daily' },
      interestPostingPeriodType: { id: 4, value: 'Monthly' },
      interestCalculationType: { id: 1, value: 'Daily Balance' },
      interestCalculationDaysInYearType: { id: 365, value: '365 Days' },
      interestCompoundingPeriodTypeOptions: [{ id: 1, value: 'Daily' }],
      interestPostingPeriodTypeOptions: [{ id: 4, value: 'Monthly' }],
      interestCalculationTypeOptions: [{ id: 1, value: 'Daily Balance' }],
      interestCalculationDaysInYearTypeOptions: [{ id: 365, value: '365 Days' }],
      nominalAnnualInterestRate: 5,
    };
    fixture.detectChanges();
  });

  it('renders the real form with template interest settings', () => {
    expect(fixture.nativeElement.querySelectorAll('mat-form-field').length).toBeGreaterThanOrEqual(5);
    expect(component.recurringDepositProductTermsForm.get('interestCompoundingPeriodType').value).toBe(1);
    expect(component.recurringDepositProductTermsForm.get('interestPostingPeriodType').value).toBe(4);
    expect(component.recurringDepositProductTermsForm.get('interestCalculationDaysInYearType').value).toBe(365);
  });

  it('requires the amount or rate before the terms are valid', () => {
    component.recurringDepositProductTermsForm.get('depositAmount').setValue('');
    expect(component.recurringDepositProductTermsForm.valid).toBe(false);
    component.recurringDepositProductTermsForm.get('depositAmount').setValue(1000);
    expect(component.recurringDepositProductTermsForm.valid).toBe(true);
  });

  it('keeps the user amount and selected interest settings in the submitted terms', () => {
    component.recurringDepositProductTermsForm.get('depositAmount').setValue(2500);
    expect(component.recurringDepositProductTerms.depositAmount).toBe(2500);
    expect(component.recurringDepositProductTerms.interestPostingPeriodType).toBe(4);
  });
});
