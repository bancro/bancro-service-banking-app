import { SharedModule } from 'app/shared/shared.module';
import { waitForAsync as async, ComponentFixture, TestBed } from '@angular/core/testing';

import { RecurringDepositsAccountPreviewStepComponent } from './recurring-deposits-account-preview-step.component';

describe('RecurringDepositsAccountPreviewStepComponent', () => {
  let component: RecurringDepositsAccountPreviewStepComponent;
  let fixture: ComponentFixture<RecurringDepositsAccountPreviewStepComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      imports: [SharedModule],
      declarations: [RecurringDepositsAccountPreviewStepComponent],
    }).compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(RecurringDepositsAccountPreviewStepComponent);
    component = fixture.componentInstance;
    component.recurringDepositsAccountTemplate = { productOptions: [{ id: 1, name: 'Synthetic recurring deposit' }] };
    component.recurringDepositsAccountProductTemplate = {
      currency: { code: 'NGN', decimalPlaces: 2 },
      accountChart: { chartSlabs: [] },
    };
    component.recurringDepositAccountData = { productId: 1, mandatoryRecommendedDepositAmount: 1000, charges: [] };
    fixture.detectChanges();
  });

  it('renders the supplied application preview', () => {
    expect(fixture.nativeElement.textContent).toContain('Synthetic recurring deposit');
  });
});
