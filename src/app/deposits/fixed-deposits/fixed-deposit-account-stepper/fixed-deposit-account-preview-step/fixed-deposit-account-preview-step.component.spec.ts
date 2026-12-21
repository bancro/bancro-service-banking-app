import { SharedModule } from 'app/shared/shared.module';
import { waitForAsync as async, ComponentFixture, TestBed } from '@angular/core/testing';

import { FixedDepositAccountPreviewStepComponent } from './fixed-deposit-account-preview-step.component';

describe('FixedDepositAccountPreviewStepComponent', () => {
  let component: FixedDepositAccountPreviewStepComponent;
  let fixture: ComponentFixture<FixedDepositAccountPreviewStepComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      imports: [SharedModule],
      declarations: [FixedDepositAccountPreviewStepComponent],
    }).compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(FixedDepositAccountPreviewStepComponent);
    component = fixture.componentInstance;
    component.fixedDepositsAccountTemplate = { productOptions: [{ id: 1, name: 'Synthetic investment' }] };
    component.fixedDepositsAccountProductTemplate = {
      currency: { code: 'NGN', decimalPlaces: 2 },
      accountChart: { chartSlabs: [] },
    };
    component.fixedDepositAccountData = { productId: 1, depositAmount: 10000, charges: [] };
    fixture.detectChanges();
  });

  it('renders the supplied application preview', () => {
    expect(fixture.nativeElement.textContent).toContain('Synthetic investment');
  });
});
