import { ComponentFixture, TestBed, waitForAsync } from '@angular/core/testing';
import { SavingProductCurrencyStepComponent } from './saving-product-currency-step.component';

describe('SavingProductCurrencyStepComponent', () => {
  let component: SavingProductCurrencyStepComponent;
  let fixture: ComponentFixture<SavingProductCurrencyStepComponent>;

  beforeEach(waitForAsync(() => {
    TestBed.configureTestingModule({
      declarations: [SavingProductCurrencyStepComponent],
      errorOnUnknownElements: true,
      errorOnUnknownProperties: true,
    }).compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(SavingProductCurrencyStepComponent);
    component = fixture.componentInstance;
    component.savingProductsTemplate = {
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
    expect(component.savingProductCurrencyForm.get('currencyCode').value).toBe('NGN');
    expect(component.savingProductCurrency.digitsAfterDecimal).toBe(2);
    expect(component.savingProductCurrency.inMultiplesOf).toBe(1);
  });

  it('requires a currency before the step is valid', () => {
    component.savingProductCurrencyForm.get('currencyCode').setValue('');
    expect(component.savingProductCurrencyForm.valid).toBe(false);
    component.savingProductCurrencyForm.get('currencyCode').setValue('NGN');
    expect(component.savingProductCurrencyForm.valid).toBe(true);
  });

  it('preserves zero decimal places for currencies that have no fractional units', () => {
    component.savingProductsTemplate.currency = { code: 'XOF', decimalPlaces: 0, inMultiplesOf: 1 };
    component.ngOnInit();
    fixture.detectChanges();
    expect(component.savingProductCurrency.digitsAfterDecimal).toBe(0);
    expect(component.savingProductCurrency.currencyCode).toBe('XOF');
  });
});
