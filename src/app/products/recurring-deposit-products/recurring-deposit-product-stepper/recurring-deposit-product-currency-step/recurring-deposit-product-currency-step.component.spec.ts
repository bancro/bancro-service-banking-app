import { ComponentFixture, TestBed, waitForAsync } from '@angular/core/testing';
import { RecurringDepositProductCurrencyStepComponent } from './recurring-deposit-product-currency-step.component';

describe('RecurringDepositProductCurrencyStepComponent', () => {
  let component: RecurringDepositProductCurrencyStepComponent;
  let fixture: ComponentFixture<RecurringDepositProductCurrencyStepComponent>;

  beforeEach(waitForAsync(() => {
    TestBed.configureTestingModule({
      declarations: [RecurringDepositProductCurrencyStepComponent],
      errorOnUnknownElements: true,
      errorOnUnknownProperties: true,
    }).compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(RecurringDepositProductCurrencyStepComponent);
    component = fixture.componentInstance;
    component.recurringDepositProductsTemplate = {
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
    expect(component.recurringDepositProductCurrencyForm.get('currencyCode').value).toBe('NGN');
    expect(component.recurringDepositProductCurrency.digitsAfterDecimal).toBe(2);
    expect(component.recurringDepositProductCurrency.inMultiplesOf).toBe(1);
  });

  it('requires a currency before the step is valid', () => {
    component.recurringDepositProductCurrencyForm.get('currencyCode').setValue('');
    expect(component.recurringDepositProductCurrencyForm.valid).toBe(false);
    component.recurringDepositProductCurrencyForm.get('currencyCode').setValue('NGN');
    expect(component.recurringDepositProductCurrencyForm.valid).toBe(true);
  });

  it('preserves zero decimal places for currencies that have no fractional units', () => {
    component.recurringDepositProductsTemplate.currency = { code: 'XOF', decimalPlaces: 0, inMultiplesOf: 1 };
    component.ngOnInit();
    fixture.detectChanges();
    expect(component.recurringDepositProductCurrency.digitsAfterDecimal).toBe(0);
    expect(component.recurringDepositProductCurrency.currencyCode).toBe('XOF');
  });
});
