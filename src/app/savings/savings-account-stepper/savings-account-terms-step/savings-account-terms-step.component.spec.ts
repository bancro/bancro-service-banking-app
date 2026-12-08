import { CdkStepper } from '@angular/cdk/stepper';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { SharedModule } from 'app/shared/shared.module';
import { SavingsAccountTermsStepComponent } from './savings-account-terms-step.component';

describe('SavingsAccountTermsStepComponent', () => {
  let fixture: ComponentFixture<SavingsAccountTermsStepComponent>;
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [SharedModule],
      declarations: [SavingsAccountTermsStepComponent],
      errorOnUnknownElements: true,
      errorOnUnknownProperties: true,
    }).compileComponents();
    fixture = TestBed.createComponent(SavingsAccountTermsStepComponent);
    fixture.detectChanges();
  });

  it('allows returning to Details even when required terms are incomplete', () => {
    expect(fixture.componentInstance.savingsAccountTermsForm.invalid).toBe(true);
    const previous = Array.from(fixture.nativeElement.querySelectorAll('button') as NodeListOf<HTMLButtonElement>).find(
      (button) => button.textContent.trim() === 'Previous',
    );
    expect(previous.disabled).toBe(false);
    previous.click();
    expect(TestBed.inject(CdkStepper).previous).toHaveBeenCalled();
  });

  it('keeps overdraft fields in step with the selected option', () => {
    const form = fixture.componentInstance.savingsAccountTermsForm;
    form.get('allowOverdraft').setValue(true);
    fixture.detectChanges();
    expect(form.contains('overdraftLimit')).toBe(true);
    form.get('allowOverdraft').setValue(false);
    fixture.detectChanges();
    expect(form.contains('overdraftLimit')).toBe(false);
  });
});
