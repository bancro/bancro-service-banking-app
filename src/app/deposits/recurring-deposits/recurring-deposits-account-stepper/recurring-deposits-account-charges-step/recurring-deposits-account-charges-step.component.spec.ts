import { SharedModule } from 'app/shared/shared.module';
import { UntypedFormControl } from '@angular/forms';
import { waitForAsync as async, ComponentFixture, TestBed } from '@angular/core/testing';

import { RecurringDepositsAccountChargesStepComponent } from './recurring-deposits-account-charges-step.component';

describe('RecurringDepositsAccountChargesStepComponent', () => {
  let component: RecurringDepositsAccountChargesStepComponent;
  let fixture: ComponentFixture<RecurringDepositsAccountChargesStepComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      imports: [SharedModule],
      declarations: [RecurringDepositsAccountChargesStepComponent],
    }).compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(RecurringDepositsAccountChargesStepComponent);
    component = fixture.componentInstance;
    component.currencyCode = new UntypedFormControl('NGN');
    component.recurringDepositsAccountTemplate = { charges: [] };
    component.recurringDepositsAccountProductTemplate = { charges: [], chargeOptions: [] };
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component.chargesDataSource).toEqual([]);
    expect(component.currencyCode.value).toBe('NGN');
  });
});
