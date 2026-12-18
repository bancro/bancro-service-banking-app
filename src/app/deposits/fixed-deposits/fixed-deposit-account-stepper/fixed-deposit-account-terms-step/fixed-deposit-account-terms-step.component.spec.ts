import { ComponentFixture, TestBed } from '@angular/core/testing';
import { SettingsService } from 'app/settings/settings.service';
import { FixedDepositAccountTermsStepComponent } from './fixed-deposit-account-terms-step.component';

describe('Fixed deposit amount and period controls', () => {
  let fixture: ComponentFixture<FixedDepositAccountTermsStepComponent>;
  let component: FixedDepositAccountTermsStepComponent;
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [FixedDepositAccountTermsStepComponent],
      providers: [{ provide: SettingsService, useValue: { businessDate: new Date(2026, 11, 3) } }],
    }).compileComponents();
    fixture = TestBed.createComponent(FixedDepositAccountTermsStepComponent);
    component = fixture.componentInstance;
    component.fixedDepositsAccountTemplate = {
      interestCompoundingPeriodType: { id: 4 },
      interestPostingPeriodType: { id: 4 },
      interestCalculationType: { id: 1 },
      interestCalculationDaysInYearType: { id: 365 },
      depositAmount: 1000,
      depositPeriod: 30,
      depositPeriodFrequency: { id: 0 },
    };
    component.fixedDepositsAccountProductTemplate = {
      minDepositAmount: 100,
      maxDepositAmount: 1000,
      periodFrequencyTypeOptions: [
        { id: 0, value: 'Days' },
        { id: 1, value: 'Weeks' },
        { id: 2, value: 'Months' },
        { id: 3, value: 'Years' },
        { id: 5, value: 'Invalid' },
      ],
    };
    component.ngOnChanges();
    fixture.detectChanges();
  });
  it('keeps saved values and supports the minimum and maximum inclusively', () => {
    const amount = component.fixedDepositAccountTermsForm.get('depositAmount');
    expect(amount.value).toBe(1000);
    expect(amount.valid).toBe(true);
    amount.setValue(100);
    expect(amount.valid).toBe(true);
  });
  it('rejects out-of-bound amounts and shows an inline error', () => {
    const amount = component.fixedDepositAccountTermsForm.get('depositAmount');
    amount.setValue(99);
    amount.markAsTouched();
    fixture.detectChanges();
    expect(amount.hasError('min')).toBe(true);
    expect(fixture.nativeElement.textContent).toContain('within the product limits');
    amount.setValue(1001);
    expect(amount.hasError('max')).toBe(true);
  });
  it('rejects zero and negative deposits even when product limits are absent', () => {
    component.fixedDepositsAccountProductTemplate = { periodFrequencyTypeOptions: [] };
    component.ngOnChanges();
    const amount = component.fixedDepositAccountTermsForm.get('depositAmount');
    [0, -1].forEach((value) => {
      amount.setValue(value);
      expect(amount.invalid).toBe(true);
    });
    amount.setValue(0.01);
    expect(amount.valid).toBe(true);
  });
  it('revalidates existing amounts after changing product without overwriting input', () => {
    component.fixedDepositsAccountProductTemplate.maxDepositAmount = 500;
    component.ngOnChanges();
    expect(component.fixedDepositAccountTermsForm.get('depositAmount').value).toBe(1000);
    expect(component.fixedDepositAccountTermsForm.get('depositAmount').invalid).toBe(true);
  });
  it('offers supported units only and preserves days with ID zero', () => {
    expect(component.periodFrequencyTypeData.map((x: any) => x.id)).toEqual([0, 1, 2, 3]);
    expect(component.fixedDepositAccountTermsForm.get('depositPeriodFrequencyId').valid).toBe(true);
    expect(fixture.nativeElement.textContent).not.toContain('Invalid');
    component.fixedDepositAccountTermsForm.get('depositPeriodFrequencyId').setValue(5);
    expect(component.fixedDepositAccountTermsForm.get('depositPeriodFrequencyId').invalid).toBe(true);
  });
  it('requires a positive whole deposit period', () => {
    const period = component.fixedDepositAccountTermsForm.get('depositPeriod');
    [0, -1, 1.5].forEach((value) => {
      period.setValue(value);
      expect(period.invalid).toBe(true);
    });
    period.setValue(30);
    expect(period.valid).toBe(true);
  });
  it('uses native labelled inputs and icon buttons', () => {
    expect(fixture.nativeElement.querySelectorAll('mat-form-field').length).toBe(0);
    expect(fixture.nativeElement.querySelectorAll('.fd-button mifosx-bancro-icon').length).toBe(2);
    expect(fixture.nativeElement.textContent).toContain('Minimum: 100.00');
    expect(fixture.nativeElement.textContent).toContain('Maximum: 1,000.00');
  });
});
