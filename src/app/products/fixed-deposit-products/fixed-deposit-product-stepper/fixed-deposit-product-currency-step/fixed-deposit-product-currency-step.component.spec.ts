import { ComponentFixture, TestBed, waitForAsync } from '@angular/core/testing';
import { FixedDepositProductCurrencyStepComponent } from './fixed-deposit-product-currency-step.component';

describe('FixedDepositProductCurrencyStepComponent', () => {
  let component: FixedDepositProductCurrencyStepComponent;
  let fixture: ComponentFixture<FixedDepositProductCurrencyStepComponent>;

  beforeEach(waitForAsync(() => {
    TestBed.configureTestingModule({
      declarations: [FixedDepositProductCurrencyStepComponent],
      errorOnUnknownElements: true,
      errorOnUnknownProperties: true,
    }).compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(FixedDepositProductCurrencyStepComponent);
    component = fixture.componentInstance;
    component.fixedDepositProductsTemplate = {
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
    expect(component.fixedDepositProductCurrencyForm.get('currencyCode').value).toBe('NGN');
    expect(component.fixedDepositProductCurrency.digitsAfterDecimal).toBe(2);
    expect(component.fixedDepositProductCurrency.inMultiplesOf).toBe(1);
  });

  it('requires a currency before the step is valid', () => {
    component.fixedDepositProductCurrencyForm.get('currencyCode').setValue('');
    expect(component.fixedDepositProductCurrencyForm.valid).toBe(false);
    component.fixedDepositProductCurrencyForm.get('currencyCode').setValue('NGN');
    expect(component.fixedDepositProductCurrencyForm.valid).toBe(true);
  });

  it('preserves zero decimal places for currencies that have no fractional units', () => {
    component.fixedDepositProductsTemplate.currency = { code: 'XOF', decimalPlaces: 0, inMultiplesOf: 1 };
    component.ngOnInit();
    fixture.detectChanges();
    expect(component.fixedDepositProductCurrency.digitsAfterDecimal).toBe(0);
    expect(component.fixedDepositProductCurrency.currencyCode).toBe('XOF');
  });
  it('rejects negative precision, fractional precision and negative multiples', () => {
    const form = component.fixedDepositProductCurrencyForm;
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
