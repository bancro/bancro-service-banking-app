import { waitForAsync as async, ComponentFixture, TestBed } from '@angular/core/testing';
import { SimpleChange } from '@angular/core';

import { LoansAccountTermsStepComponent } from './loans-account-terms-step.component';

describe('LoansAccountTermsStepComponent', () => {
  let component: LoansAccountTermsStepComponent;
  let fixture: ComponentFixture<LoansAccountTermsStepComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [LoansAccountTermsStepComponent],
    }).compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(LoansAccountTermsStepComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('keeps entered terms and collateral when validity or principal inputs change', () => {
    component.loansAccountTermsForm.patchValue({ principalAmount: 12345.67, interestRatePerPeriod: 3.5 });
    const collateral = [{ value: 2, type: { collateralId: 9 } }];
    component.collateralDataSource = collateral;
    component.loansAccountProductTemplate = { principal: 100 };
    component.ngOnChanges({ loansAccountFormValid: new SimpleChange(false, true, false) });
    expect(component.loansAccountTermsForm.get('principalAmount').value).toBe(12345.67);
    expect(component.loansAccountTermsForm.get('interestRatePerPeriod').value).toBe(3.5);
    expect(component.collateralDataSource).toBe(collateral);
  });
});
