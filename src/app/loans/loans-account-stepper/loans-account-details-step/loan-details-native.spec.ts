import { Component, ChangeDetectionStrategy } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule } from '@angular/forms';
import { MatStepperModule } from '@angular/material/stepper';
import { NoopAnimationsModule } from '@angular/platform-browser/animations';
import { RouterTestingModule } from '@angular/router/testing';
import { By } from '@angular/platform-browser';
import { of } from 'rxjs';
import { IconsModule } from 'app/shared/icons.module';
import { SharedModule } from 'app/shared/shared.module';
import { SettingsService } from 'app/settings/settings.service';
import { LoansService } from '../../loans.service';
import { LoansAccountDetailsStepComponent } from './loans-account-details-step.component';

@Component({
  template:
    '<mat-horizontal-stepper><mat-step><mifosx-loans-account-details-step [loansAccountTemplate]="template"></mifosx-loans-account-details-step></mat-step><mat-step>Terms page</mat-step></mat-horizontal-stepper>',
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: false,
})
class LoanDetailsHostComponent {
  template = { clientId: 1115, productOptions: [{ id: 9, name: 'Synthetic loan' }] };
}

describe('Loan application native details form', () => {
  let fixture: ComponentFixture<LoanDetailsHostComponent>;
  let component: LoansAccountDetailsStepComponent;
  let service: any;
  beforeEach(async () => {
    service = {
      getLoansAccountTemplateResource: jasmine.createSpy().and.returnValue(
        of({
          loanOfficerOptions: [],
          loanPurposeOptions: [],
          fundOptions: [],
          accountLinkingOptions: [{ id: 63, accountNo: '000000063', productName: 'Synthetic savings' }],
        }),
      ),
    };
    await TestBed.configureTestingModule({
      imports: [
        CommonModule,
        ReactiveFormsModule,
        MatStepperModule,
        NoopAnimationsModule,
        RouterTestingModule,
        IconsModule,
        SharedModule,
      ],
      declarations: [LoanDetailsHostComponent, LoansAccountDetailsStepComponent],
      providers: [
        { provide: LoansService, useValue: service },
        {
          provide: SettingsService,
          useValue: { businessDate: new Date(2026, 11, 3), maxFutureDate: new Date(2100, 0, 1) },
        },
      ],
    }).compileComponents();
    fixture = TestBed.createComponent(LoanDetailsHostComponent);
    fixture.detectChanges();
    component = fixture.debugElement.query(By.directive(LoansAccountDetailsStepComponent)).componentInstance;
  });
  function selectProduct() {
    const select: HTMLSelectElement = fixture.nativeElement.querySelector('select[formControlName=productId]');
    select.selectedIndex = 1;
    select.dispatchEvent(new Event('change'));
    fixture.detectChanges();
  }
  function setDate(value: string) {
    const input: HTMLInputElement = fixture.nativeElement.querySelector('[formControlName=expectedDisbursementDate]');
    input.value = value;
    input.dispatchEvent(new Event('input'));
    input.dispatchEvent(new Event('blur'));
    fixture.detectChanges();
  }
  it('retains numeric product identifiers and loads the selected product dependencies', () => {
    selectProduct();
    expect(service.getLoansAccountTemplateResource).toHaveBeenCalledWith(1115, false, 9);
    expect(component.loansAccountDetails.productId).toBe(9);
  });
  it('retains local calendar Date values for the existing submission payload', () => {
    selectProduct();
    setDate('2026-12-04');
    const date = component.loansAccountDetails.expectedDisbursementDate;
    expect(date instanceof Date).toBe(true);
    expect([date.getFullYear(), date.getMonth(), date.getDate()]).toEqual([2026, 11, 4]);
    expect(component.loansAccountDetailsForm.valid).toBe(true);
  });
  it('rejects a disbursement date before submission and keeps the Next action disabled', () => {
    selectProduct();
    setDate('2026-12-02');
    expect(component.loansAccountDetailsForm.get('expectedDisbursementDate').hasError('nativeDateMin')).toBe(true);
    expect(fixture.nativeElement.querySelector('button[matStepperNext]').disabled).toBe(true);
    expect(fixture.nativeElement.textContent).toContain('Choose a date on or after the application date');
  });
  it('retains the numeric linked savings ID and boolean standing instruction choice', () => {
    selectProduct();
    const input: HTMLInputElement = fixture.nativeElement.querySelector('mifosx-account-select input');
    input.dispatchEvent(new Event('focus'));
    fixture.detectChanges();
    const option: HTMLElement =
      document.querySelector('[role=option][data-account-code="000000063"]') ||
      Array.from(document.querySelectorAll<HTMLElement>('[role=option]')).find((item) =>
        item.textContent.includes('000000063'),
      );
    expect(option).toBeTruthy();
    option.click();
    fixture.detectChanges();
    const check: HTMLInputElement = fixture.nativeElement.querySelector('input[type=checkbox]');
    check.click();
    expect(component.loansAccountDetails.linkAccountId).toBe(63);
    expect(component.loansAccountDetails.createStandingInstructionAtDisbursement).toBe(true);
  });
  it('moves to Terms without submitting a loan', async () => {
    selectProduct();
    setDate('2026-12-04');
    const button: HTMLButtonElement = fixture.nativeElement.querySelector('button[matStepperNext]');
    expect(button.type).toBe('button');
    button.click();
    fixture.detectChanges();
    await fixture.whenStable();
    expect(fixture.nativeElement.querySelector('[role=tab][aria-selected=true]').getAttribute('aria-posinset')).toBe(
      '2',
    );
  });
});
