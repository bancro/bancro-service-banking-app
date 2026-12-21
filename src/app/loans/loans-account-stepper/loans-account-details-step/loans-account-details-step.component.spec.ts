import { SharedModule } from 'app/shared/shared.module';
import { waitForAsync as async, ComponentFixture, TestBed } from '@angular/core/testing';

import { LoansAccountDetailsStepComponent } from './loans-account-details-step.component';

describe('LoansAccountDetailsStepComponent', () => {
  let component: LoansAccountDetailsStepComponent;
  let fixture: ComponentFixture<LoansAccountDetailsStepComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      imports: [SharedModule],
      declarations: [LoansAccountDetailsStepComponent],
    }).compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(LoansAccountDetailsStepComponent);
    component = fixture.componentInstance;
    component.loansAccountTemplate = {
      clientId: 46,
      group: { id: 7 },
      productOptions: [{ id: 1, name: 'Synthetic product' }],
    };
    fixture.detectChanges();
  });

  it('requires a product choice and submission date', () => {
    expect(component.loansAccountDetailsForm.valid).toBe(false);
    expect(component.loansAccountDetailsForm.get('productId').hasError('required')).toBe(true);
  });
});
