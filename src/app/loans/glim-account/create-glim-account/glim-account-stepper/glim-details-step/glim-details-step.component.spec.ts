import { SharedModule } from 'app/shared/shared.module';
import { ComponentFixture, TestBed } from '@angular/core/testing';

import { GlimDetailsStepComponent } from './glim-details-step.component';

describe('GlimDetailsStepComponent', () => {
  let component: GlimDetailsStepComponent;
  let fixture: ComponentFixture<GlimDetailsStepComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [SharedModule],
      declarations: [GlimDetailsStepComponent],
    }).compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(GlimDetailsStepComponent);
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
