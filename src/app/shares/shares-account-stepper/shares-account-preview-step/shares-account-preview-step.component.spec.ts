import { SharedModule } from 'app/shared/shared.module';
import { UntypedFormGroup, UntypedFormControl } from '@angular/forms';
import { waitForAsync as async, ComponentFixture, TestBed } from '@angular/core/testing';

import { SharesAccountPreviewStepComponent } from './shares-account-preview-step.component';

describe('SharesAccountPreviewStepComponent', () => {
  let component: SharesAccountPreviewStepComponent;
  let fixture: ComponentFixture<SharesAccountPreviewStepComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      imports: [SharedModule],
      declarations: [SharesAccountPreviewStepComponent],
    }).compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(SharesAccountPreviewStepComponent);
    component = fixture.componentInstance;
    component.sharesAccountTemplate = { productOptions: [{ id: 1, name: 'Synthetic share product' }] };
    component.sharesAccountProductTemplate = { currency: { code: 'NGN', displayLabel: 'Nigerian Naira' } };
    component.sharesAccount = { productId: 1, requestedShares: 10, charges: [] };
    component.sharesAccountTermsForm = new UntypedFormGroup({
      currencyCode: new UntypedFormControl('NGN'),
      decimal: new UntypedFormControl(2),
      unitPrice: new UntypedFormControl(25),
      currencyMultiple: new UntypedFormControl(1),
    });
    fixture.detectChanges();
  });

  it('renders the supplied application preview', () => {
    expect(fixture.nativeElement.textContent).toContain('Synthetic share product');
  });
});
