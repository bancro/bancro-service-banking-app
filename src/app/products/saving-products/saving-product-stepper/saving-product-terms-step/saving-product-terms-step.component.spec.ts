import { ComponentFixture, TestBed, waitForAsync } from '@angular/core/testing';
import { SavingProductTermsStepComponent } from './saving-product-terms-step.component';

describe('SavingProductTermsStepComponent', () => {
  let component: SavingProductTermsStepComponent;
  let fixture: ComponentFixture<SavingProductTermsStepComponent>;

  beforeEach(waitForAsync(() => {
    TestBed.configureTestingModule({ declarations: [SavingProductTermsStepComponent] }).compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(SavingProductTermsStepComponent);
    component = fixture.componentInstance;
    component.savingProductsTemplate = {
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
    expect(component.savingProductTermsForm.get('interestCompoundingPeriodType').value).toBe(1);
    expect(component.savingProductTermsForm.get('interestPostingPeriodType').value).toBe(4);
    expect(component.savingProductTermsForm.get('interestCalculationDaysInYearType').value).toBe(365);
  });

  it('requires the amount or rate before the terms are valid', () => {
    component.savingProductTermsForm.get('nominalAnnualInterestRate').setValue('');
    expect(component.savingProductTermsForm.valid).toBe(false);
    component.savingProductTermsForm.get('nominalAnnualInterestRate').setValue(1000);
    expect(component.savingProductTermsForm.valid).toBe(true);
  });

  it('keeps the user amount and selected interest settings in the submitted terms', () => {
    component.savingProductTermsForm.get('nominalAnnualInterestRate').setValue(2500);
    expect(component.savingProductTerms.nominalAnnualInterestRate).toBe(2500);
    expect(component.savingProductTerms.interestPostingPeriodType).toBe(4);
  });
  it('rejects negative interest while retaining zero-interest products', () => {
    const control = component.savingProductTermsForm.get('nominalAnnualInterestRate');
    control.setValue(-5);
    expect(control.invalid).toBe(true);
    control.setValue(0);
    expect(control.valid).toBe(true);
  });
});
