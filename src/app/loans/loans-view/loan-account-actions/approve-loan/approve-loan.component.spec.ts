import { ComponentFixture, TestBed } from '@angular/core/testing';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule } from '@angular/forms';
import { RouterTestingModule } from '@angular/router/testing';
import { ActivatedRoute, Router } from '@angular/router';
import { of, Subject, throwError } from 'rxjs';
import { IconsModule } from 'app/shared/icons.module';
import { NativeDateDirective } from 'app/shared/native-date/native-date.directive';
import { AuthenticationService } from 'app/core/authentication/authentication.service';
import { SettingsService } from 'app/settings/settings.service';
import { Dates } from 'app/core/utils/dates';
import { LoansService } from 'app/loans/loans.service';
import { ApproveLoanComponent } from './approve-loan.component';

describe('Loan approval form', () => {
  let fixture: ComponentFixture<ApproveLoanComponent>;
  let component: ApproveLoanComponent;
  let api: any;
  let router: any;
  let request: Subject<any>;
  let grants: string[];
  const day = new Date(2026, 11, 3);
  beforeEach(async () => {
    grants = ['APPROVE_LOAN'];
    request = new Subject();
    api = {
      getApproveAssociationsDetails: jasmine.createSpy().and.returnValue(
        of({
          clientName: 'Synthetic customer',
          accountNo: '000000028',
          principal: 1000,
          currency: { code: 'NGN' },
          timeline: { submittedOnDate: [2026, 12, 1], expectedDisbursementDate: [2026, 12, 4] },
        }),
      ),
      loanActionButtons: jasmine.createSpy().and.returnValue(request),
    };
    await TestBed.configureTestingModule({
      imports: [CommonModule, ReactiveFormsModule, RouterTestingModule, IconsModule],
      declarations: [ApproveLoanComponent, NativeDateDirective],
      providers: [
        {
          provide: ActivatedRoute,
          useValue: {
            data: of({ actionButtonData: { approvalAmount: 1000 } }),
            snapshot: { params: { loanId: '28' } },
          },
        },
        { provide: LoansService, useValue: api },
        {
          provide: SettingsService,
          useValue: { businessDate: day, dateFormat: 'yyyy-MM-dd', language: { code: 'en' } },
        },
        {
          provide: Dates,
          useValue: {
            formatDate: (date: Date) =>
              [
                date.getFullYear(),
                String(date.getMonth() + 1).padStart(2, '0'),
                String(date.getDate()).padStart(2, '0'),
              ].join('-'),
          },
        },
        { provide: AuthenticationService, useValue: { getCredentials: () => ({ permissions: grants }) } },
      ],
    }).compileComponents();
    fixture = TestBed.createComponent(ApproveLoanComponent);
    component = fixture.componentInstance;
    router = TestBed.inject(Router);
    spyOn(router, 'navigate').and.returnValue(Promise.resolve(true));
    fixture.detectChanges();
  });
  afterEach(() => fixture.destroy());
  it('shows one approved amount, customer context, currency and grouped preview', () => {
    expect(fixture.nativeElement.querySelectorAll('[formControlName=approvedLoanAmount]').length).toBe(1);
    expect(fixture.nativeElement.textContent).toContain('Synthetic customer');
    expect(fixture.nativeElement.textContent).toContain('1,000.00 NGN');
    expect(fixture.nativeElement.textContent).not.toContain('Transaction Amount');
  });
  it('parses API calendar arrays without JavaScript string-date coercion', () => {
    const date = component.approveLoanForm.value.expectedDisbursementDate;
    expect([date.getFullYear(), date.getMonth(), date.getDate()]).toEqual([2026, 11, 4]);
  });
  it('sends one approval request and preserves form Date values', () => {
    component.submit();
    component.submit();
    expect(api.loanActionButtons).toHaveBeenCalledTimes(1);
    const args = api.loanActionButtons.calls.mostRecent().args;
    expect(args[0]).toBe('28');
    expect(args[1]).toBe('approve');
    expect(args[2].approvedLoanAmount).toBe(1000);
    expect(args[2].approvedOnDate).toBe('2026-12-03');
    expect(args[2].expectedDisbursementDate).toBe('2026-12-04');
    expect(component.approveLoanForm.value.approvedOnDate).toBe(day);
    request.next({ resourceId: 28 });
    request.complete();
    component.submit();
    expect(api.loanActionButtons).toHaveBeenCalledTimes(1);
    expect(router.navigate).toHaveBeenCalled();
  });
  it('rejects missing, zero and negative approved amounts', () => {
    for (const value of [null, 0, -10]) {
      component.approveLoanForm.patchValue({ approvedLoanAmount: value });
      component.submit();
    }
    expect(api.loanActionButtons).not.toHaveBeenCalled();
  });
  for (const response of [{ commandId: 41 }, { commandId: 41, resourceId: 28, rollbackTransaction: true }]) {
    it('shows pending independent approval without claiming completion: ' + JSON.stringify(response), () => {
      component.submit();
      request.next(response);
      request.complete();
      fixture.detectChanges();
      expect(router.navigate).not.toHaveBeenCalled();
      expect(fixture.nativeElement.querySelector('[role=status]').textContent).toContain('independent approval');
      component.submit();
      expect(api.loanActionButtons).toHaveBeenCalledTimes(1);
    });
  }
  it('rejects approval before submission or after the business date', () => {
    for (const date of [new Date(2026, 10, 30), new Date(2026, 11, 4)]) {
      component.approveLoanForm.patchValue({ approvedOnDate: date });
      component.submit();
    }
    expect(api.loanActionButtons).not.toHaveBeenCalled();
  });
  it('rejects expected disbursement before approval', () => {
    component.approveLoanForm.patchValue({ expectedDisbursementDate: new Date(2026, 11, 2) });
    component.submit();
    expect(api.loanActionButtons).not.toHaveBeenCalled();
  });
  it('omits an optional absent disbursement date instead of sending a null date', () => {
    component.approveLoanForm.patchValue({ expectedDisbursementDate: null });
    component.submit();
    expect(api.loanActionButtons.calls.mostRecent().args[2].expectedDisbursementDate).toBeUndefined();
  });
  it('preserves field values and displays field-specific rejection feedback', () => {
    component.approveLoanForm.patchValue({ note: 'Retain this note' });
    const original = component.approveLoanForm.value;
    component.submit();
    request.error({
      status: 400,
      error: {
        errors: [{ parameterName: 'approvedLoanAmount', defaultUserMessage: 'Amount exceeds requested principal.' }],
      },
    });
    expect(component.approveLoanForm.value).toEqual(original);
    expect(component.error).toContain('Approved loan amount');
    expect(component.error).toContain('Amount exceeds');
    expect(component.uncertain).toBe(false);
    expect(component.saving).toBe(false);
  });
  it('blocks blind retries after an unknown server outcome', () => {
    component.submit();
    request.error({ status: 0 });
    component.submit();
    expect(component.uncertain).toBe(true);
    expect(api.loanActionButtons).toHaveBeenCalledTimes(1);
    expect(component.error).toContain('transaction history before trying again');
  });
  it('does not navigate or allow a retry after an empty success response', () => {
    component.submit();
    request.next({});
    request.complete();
    component.submit();
    expect(router.navigate).not.toHaveBeenCalled();
    expect(api.loanActionButtons).toHaveBeenCalledTimes(1);
    expect(component.uncertain).toBe(true);
  });
  it('requires approval permission and confirmed loan context', () => {
    grants = [];
    component.submit();
    expect(api.loanActionButtons).not.toHaveBeenCalled();
    grants = ['APPROVE_LOAN'];
    component.loading = true;
    component.submit();
    expect(api.loanActionButtons).not.toHaveBeenCalled();
  });
  it('releases the in-flight subscription when leaving the form', () => {
    component.submit();
    component.ngOnDestroy();
    expect(request.observers.length).toBe(0);
    expect(component.saving).toBe(false);
  });
});
