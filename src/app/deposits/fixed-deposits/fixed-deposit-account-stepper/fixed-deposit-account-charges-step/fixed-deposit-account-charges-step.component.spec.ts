import { SharedModule } from 'app/shared/shared.module';
import { UntypedFormControl } from '@angular/forms';
import { waitForAsync as async, ComponentFixture, TestBed } from '@angular/core/testing';

import { FixedDepositAccountChargesStepComponent } from './fixed-deposit-account-charges-step.component';

describe('FixedDepositAccountChargesStepComponent', () => {
  let component: FixedDepositAccountChargesStepComponent;
  let fixture: ComponentFixture<FixedDepositAccountChargesStepComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      imports: [SharedModule],
      declarations: [FixedDepositAccountChargesStepComponent],
    }).compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(FixedDepositAccountChargesStepComponent);
    component = fixture.componentInstance;
    component.currencyCode = new UntypedFormControl('NGN');
    component.fixedDepositsAccountTemplate = { charges: [] };
    component.fixedDepositsAccountProductTemplate = { charges: [], chargeOptions: [] };
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component.chargesDataSource).toEqual([]);
    expect(component.currencyCode.value).toBe('NGN');
  });
});
