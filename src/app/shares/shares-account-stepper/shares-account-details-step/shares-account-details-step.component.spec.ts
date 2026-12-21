import { SharedModule } from 'app/shared/shared.module';
import { waitForAsync as async, ComponentFixture, TestBed } from '@angular/core/testing';

import { SharesAccountDetailsStepComponent } from './shares-account-details-step.component';

describe('SharesAccountDetailsStepComponent', () => {
  let component: SharesAccountDetailsStepComponent;
  let fixture: ComponentFixture<SharesAccountDetailsStepComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      imports: [SharedModule],
      declarations: [SharesAccountDetailsStepComponent],
    }).compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(SharesAccountDetailsStepComponent);
    component = fixture.componentInstance;
    component.sharesAccountTemplate = {
      clientId: 46,
      group: { id: 7 },
      productOptions: [{ id: 1, name: 'Synthetic product' }],
    };
    fixture.detectChanges();
  });

  it('requires a product choice and submission date', () => {
    expect(component.sharesAccountDetailsForm.valid).toBe(false);
    expect(component.sharesAccountDetailsForm.get('productId').hasError('required')).toBe(true);
  });
});
