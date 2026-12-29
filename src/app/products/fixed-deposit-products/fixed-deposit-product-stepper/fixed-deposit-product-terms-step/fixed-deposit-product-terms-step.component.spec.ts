import { ComponentFixture, TestBed, waitForAsync } from '@angular/core/testing';
import { FixedDepositProductTermsStepComponent } from './fixed-deposit-product-terms-step.component';

describe('FixedDepositProductTermsStepComponent', () => {
  let component: FixedDepositProductTermsStepComponent;
  let fixture: ComponentFixture<FixedDepositProductTermsStepComponent>;

  beforeEach(waitForAsync(() => {
    TestBed.configureTestingModule({ declarations: [FixedDepositProductTermsStepComponent] }).compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(FixedDepositProductTermsStepComponent);
    component = fixture.componentInstance;
    component.fixedDepositProductsTemplate = {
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

  it('rejects reversed amount bounds and an amount outside the configured range', () => {
    const form = component.fixedDepositProductTermsForm;
    form.patchValue({ minDepositAmount: 1000, depositAmount: 500, maxDepositAmount: 100 });
    expect(form.hasError('amountRange')).toBe(true);
    form.patchValue({ minDepositAmount: 100, depositAmount: 500, maxDepositAmount: 1000 });
    expect(form.hasError('amountRange')).toBe(false);
    form.get('depositAmount').setValue(-1);
    expect(form.get('depositAmount').invalid).toBe(true);
  });
  it('renders the real form with template interest settings', () => {
    expect(fixture.nativeElement.querySelectorAll('mat-form-field').length).toBeGreaterThanOrEqual(5);
    expect(component.fixedDepositProductTermsForm.get('interestCompoundingPeriodType').value).toBe(1);
    expect(component.fixedDepositProductTermsForm.get('interestPostingPeriodType').value).toBe(4);
    expect(component.fixedDepositProductTermsForm.get('interestCalculationDaysInYearType').value).toBe(365);
  });

  it('requires the amount or rate before the terms are valid', () => {
    component.fixedDepositProductTermsForm.get('depositAmount').setValue('');
    expect(component.fixedDepositProductTermsForm.valid).toBe(false);
    component.fixedDepositProductTermsForm.get('depositAmount').setValue(1000);
    expect(component.fixedDepositProductTermsForm.valid).toBe(true);
  });

  it('keeps the user amount and selected interest settings in the submitted terms', () => {
    component.fixedDepositProductTermsForm.get('depositAmount').setValue(2500);
    expect(component.fixedDepositProductTerms.depositAmount).toBe(2500);
    expect(component.fixedDepositProductTerms.interestPostingPeriodType).toBe(4);
  });
});
