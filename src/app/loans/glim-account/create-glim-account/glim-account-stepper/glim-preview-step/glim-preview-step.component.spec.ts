import { SharedModule } from 'app/shared/shared.module';
import { ComponentFixture, TestBed } from '@angular/core/testing';

import { GlimPreviewStepComponent } from './glim-preview-step.component';

describe('GlimPreviewStepComponent', () => {
  let component: GlimPreviewStepComponent;
  let fixture: ComponentFixture<GlimPreviewStepComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [SharedModule],
      declarations: [GlimPreviewStepComponent],
    }).compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(GlimPreviewStepComponent);
    component = fixture.componentInstance;
    component.loansAccountTemplate = { productOptions: [{ id: 1, name: 'Synthetic group loan' }] };
    component.loansAccountProductTemplate = {
      currency: { code: 'NGN' },
      interestRateFrequencyType: { value: 'Per month' },
      overdueCharges: [],
    };
    component.loansAccount = { productId: 1, principal: 10000, charges: [] };
    fixture.detectChanges();
  });

  it('renders the supplied application preview', () => {
    expect(fixture.nativeElement.textContent).toContain('Synthetic group loan');
  });
});
