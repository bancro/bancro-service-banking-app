import { ComponentFixture, TestBed, waitForAsync } from '@angular/core/testing';
import { LoanProductCurrencyStepComponent } from './loan-product-currency-step.component';

describe('LoanProductCurrencyStepComponent', () => {
  let component: LoanProductCurrencyStepComponent;
  let fixture: ComponentFixture<LoanProductCurrencyStepComponent>;

  beforeEach(waitForAsync(() => {
    TestBed.configureTestingModule({
      declarations: [LoanProductCurrencyStepComponent],
      errorOnUnknownElements: true,
      errorOnUnknownProperties: true,
    }).compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(LoanProductCurrencyStepComponent);
    component = fixture.componentInstance;
    component.loanProductsTemplate = {
      id: 7,
      currency: { code: 'NGN', name: 'Nigerian Naira', decimalPlaces: 2, inMultiplesOf: 1 },
      currencyOptions: [
        { code: 'NGN', name: 'Nigerian Naira' },
        { code: 'XOF', name: 'CFA Franc' },
      ],
    };
    fixture.detectChanges();
  });

  it('renders the real currency controls and retains the template values', () => {
    expect(fixture.nativeElement.querySelector('mat-select')).toBeTruthy();
    expect(component.loanProductCurrencyForm.get('currencyCode').value).toBe('NGN');
    expect(component.loanProductCurrency.digitsAfterDecimal).toBe(2);
    expect(component.loanProductCurrency.inMultiplesOf).toBe(1);
  });

  it('requires a currency before the step is valid', () => {
    component.loanProductCurrencyForm.get('currencyCode').setValue('');
    expect(component.loanProductCurrencyForm.valid).toBe(false);
    component.loanProductCurrencyForm.get('currencyCode').setValue('NGN');
    expect(component.loanProductCurrencyForm.valid).toBe(true);
  });

  it('uses the selected default currency precision when the new template has no currency code', () => {
    component.loanProductsTemplate.currency = { code: '', decimalPlaces: 0 };
    component.loanProductsTemplate.currencyOptions[0].decimalPlaces = 2;
    component.ngOnInit();
    fixture.detectChanges();
    expect(component.loanProductCurrency.currencyCode).toBe('NGN');
    expect(component.loanProductCurrency.digitsAfterDecimal).toBe(2);
  });

  it('preserves zero decimal places for currencies that have no fractional units', () => {
    component.loanProductsTemplate.currency = { code: 'XOF', decimalPlaces: 0, inMultiplesOf: 1 };
    component.ngOnInit();
    fixture.detectChanges();
    expect(component.loanProductCurrency.digitsAfterDecimal).toBe(0);
    expect(component.loanProductCurrency.currencyCode).toBe('XOF');
  });
  it('rejects negative precision, fractional precision and negative multiples', () => {
    const form = component.loanProductCurrencyForm;
    for (const value of [-3, 1.5, 7]) {
      form.get('digitsAfterDecimal').setValue(value);
      expect(form.invalid).toBe(true);
    }
    form.get('digitsAfterDecimal').setValue(2);
    form.get('inMultiplesOf').setValue(-1);
    expect(form.invalid).toBe(true);
    form.get('inMultiplesOf').setValue(1);
    expect(form.valid).toBe(true);
  });
});
