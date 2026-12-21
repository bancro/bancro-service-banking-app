import { ComponentFixture, TestBed, waitForAsync } from '@angular/core/testing';
import { ShareProductCurrencyStepComponent } from './share-product-currency-step.component';

describe('ShareProductCurrencyStepComponent', () => {
  let component: ShareProductCurrencyStepComponent;
  let fixture: ComponentFixture<ShareProductCurrencyStepComponent>;

  beforeEach(waitForAsync(() => {
    TestBed.configureTestingModule({
      declarations: [ShareProductCurrencyStepComponent],
      errorOnUnknownElements: true,
      errorOnUnknownProperties: true,
    }).compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(ShareProductCurrencyStepComponent);
    component = fixture.componentInstance;
    component.shareProductsTemplate = {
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
    expect(component.shareProductCurrencyForm.get('currencyCode').value).toBe('NGN');
    expect(component.shareProductCurrency.digitsAfterDecimal).toBe(2);
    expect(component.shareProductCurrency.inMultiplesOf).toBe(1);
  });

  it('requires a currency before the step is valid', () => {
    component.shareProductCurrencyForm.get('currencyCode').setValue('');
    expect(component.shareProductCurrencyForm.valid).toBe(false);
    component.shareProductCurrencyForm.get('currencyCode').setValue('NGN');
    expect(component.shareProductCurrencyForm.valid).toBe(true);
  });

  it('preserves zero decimal places for currencies that have no fractional units', () => {
    component.shareProductsTemplate.currency = { code: 'XOF', decimalPlaces: 0, inMultiplesOf: 1 };
    component.ngOnInit();
    fixture.detectChanges();
    expect(component.shareProductCurrency.digitsAfterDecimal).toBe(0);
    expect(component.shareProductCurrency.currencyCode).toBe('XOF');
  });
});
