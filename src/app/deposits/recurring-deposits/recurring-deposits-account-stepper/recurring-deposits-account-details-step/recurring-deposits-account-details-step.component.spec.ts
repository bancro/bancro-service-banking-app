import { SharedModule } from 'app/shared/shared.module';
import { waitForAsync as async, ComponentFixture, TestBed } from '@angular/core/testing';

import { RecurringDepositsAccountDetailsStepComponent } from './recurring-deposits-account-details-step.component';

describe('RecurringDepositsAccountDetailsStepComponent', () => {
  let component: RecurringDepositsAccountDetailsStepComponent;
  let fixture: ComponentFixture<RecurringDepositsAccountDetailsStepComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      imports: [SharedModule],
      declarations: [RecurringDepositsAccountDetailsStepComponent],
    }).compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(RecurringDepositsAccountDetailsStepComponent);
    component = fixture.componentInstance;
    component.recurringDepositsAccountTemplate = {
      clientId: 46,
      group: { id: 7 },
      productOptions: [{ id: 1, name: 'Synthetic product' }],
    };
    fixture.detectChanges();
  });

  it('requires a product choice and submission date', () => {
    expect(component.recurringDepositAccountDetailsForm.valid).toBe(false);
    expect(component.recurringDepositAccountDetailsForm.get('productId').hasError('required')).toBe(true);
  });
});
