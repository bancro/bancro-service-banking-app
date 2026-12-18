import { ComponentFixture, TestBed } from '@angular/core/testing';
import { UntypedFormBuilder } from '@angular/forms';
import { By } from '@angular/platform-browser';
import { Router, RouterLink } from '@angular/router';
import { SharedModule } from 'app/shared/shared.module';
import { SavingsAccountPreviewStepComponent } from './savings-account-preview-step.component';

describe('SavingsAccountPreviewStepComponent', () => {
  let fixture: ComponentFixture<SavingsAccountPreviewStepComponent>;
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [SavingsAccountPreviewStepComponent],
      imports: [SharedModule],
      errorOnUnknownElements: true,
      errorOnUnknownProperties: true,
    }).compileComponents();
    fixture = TestBed.createComponent(SavingsAccountPreviewStepComponent);
    const component = fixture.componentInstance;
    component.savingsAccountTemplate = { productOptions: [{ id: 46, name: 'Synthetic savings' }] };
    component.savingsAccountProductTemplate = { fieldOfficerOptions: [] };
    component.savingsAccountTermsForm = new UntypedFormBuilder().group({ currencyCode: 'NGN', decimal: 2 });
    component.savingsAccount = { productId: 46, submittedOnDate: new Date(2026, 11, 3), charges: [] };
  });

  it('renders the selected product and currency before any submission', () => {
    const submit = spyOn(fixture.componentInstance.submit, 'emit');
    fixture.detectChanges();
    expect(fixture.nativeElement.textContent).toContain('Synthetic savings');
    expect(fixture.nativeElement.textContent).toContain('NGN');
    expect(submit).not.toHaveBeenCalled();
  });

  for (const path of ['/clients/1135/general', '/groups/12/general']) {
    it('cancels to the supplied existing profile ' + path, () => {
      fixture.componentInstance.cancelRoute = [path];
      fixture.detectChanges();
      const link = fixture.debugElement.query(By.directive(RouterLink)).injector.get(RouterLink);
      expect(TestBed.inject(Router).serializeUrl(link.urlTree)).toBe(path);
    });
  }

  it('retains the account-relative destination for existing edit callers', () => {
    expect(fixture.componentInstance.cancelRoute).toEqual(['../']);
  });
});
