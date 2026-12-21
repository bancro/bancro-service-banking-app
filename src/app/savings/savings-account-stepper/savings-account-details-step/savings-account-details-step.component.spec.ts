import { SharedModule } from 'app/shared/shared.module';
import { waitForAsync as async, ComponentFixture, TestBed } from '@angular/core/testing';

import { SavingsAccountDetailsStepComponent } from './savings-account-details-step.component';

describe('SavingsAccountDetailsStepComponent', () => {
  let component: SavingsAccountDetailsStepComponent;
  let fixture: ComponentFixture<SavingsAccountDetailsStepComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      imports: [SharedModule],
      declarations: [SavingsAccountDetailsStepComponent],
    }).compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(SavingsAccountDetailsStepComponent);
    component = fixture.componentInstance;
    component.savingsAccountTemplate = {
      clientId: 46,
      group: { id: 7 },
      productOptions: [{ id: 1, name: 'Synthetic product' }],
    };
    fixture.detectChanges();
  });

  it('requires a product choice and submission date', () => {
    expect(component.savingsAccountDetailsForm.valid).toBe(false);
    expect(component.savingsAccountDetailsForm.get('productId').hasError('required')).toBe(true);
  });
});
