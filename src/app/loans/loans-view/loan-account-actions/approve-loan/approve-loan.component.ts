import { Component, OnInit, OnDestroy } from '@angular/core';
import { UntypedFormGroup, UntypedFormBuilder, Validators } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { Subject } from 'rxjs';
import { finalize, takeUntil } from 'rxjs/operators';
import { Dates } from 'app/core/utils/dates';
import { LoansService } from 'app/loans/loans.service';
import { SettingsService } from 'app/settings/settings.service';
import { AuthenticationService } from 'app/core/authentication/authentication.service';

@Component({
  selector: 'mifosx-approve-loan',
  templateUrl: './approve-loan.component.html',
  styleUrls: ['./approve-loan.component.scss'],
})
export class ApproveLoanComponent implements OnInit, OnDestroy {
  approveLoanForm: UntypedFormGroup;
  loanData: any = {};
  associationData: any;
  minDate = new Date(2000, 0, 1);
  maxDate: Date;
  loanId: any;
  loading = true;
  saving = false;
  uncertain = false;
  error = '';
  notice = '';
  private destroyed = new Subject<void>();
  constructor(
    private formBuilder: UntypedFormBuilder,
    private route: ActivatedRoute,
    private dateUtils: Dates,
    private loanService: LoansService,
    private router: Router,
    private settingsService: SettingsService,
    private auth: AuthenticationService,
  ) {
    this.route.data
      .pipe(takeUntil(this.destroyed))
      .subscribe((data: { actionButtonData: any }) => (this.loanData = data.actionButtonData));
    this.loanId = this.route.snapshot.params['loanId'];
  }
  get canApprove(): boolean {
    const grants = this.auth.getCredentials()?.permissions || [];
    return grants.includes('ALL_FUNCTIONS') || grants.includes('APPROVE_LOAN');
  }
  get currencyCode(): string {
    return this.associationData?.currency?.code || this.loanData.currency?.code || '';
  }
  ngOnInit(): void {
    this.maxDate = this.settingsService.businessDate;
    this.setApproveLoanForm();
    this.loanService
      .getApproveAssociationsDetails(this.loanId)
      .pipe(takeUntil(this.destroyed))
      .subscribe({
        next: (response: any) => {
          this.associationData = response;
          this.minDate = this.calendarDate(response.timeline?.submittedOnDate) || this.minDate;
          const expected = this.calendarDate(response.timeline?.expectedDisbursementDate);
          if (expected && !this.approveLoanForm.get('expectedDisbursementDate').dirty) {
            this.approveLoanForm.patchValue({ expectedDisbursementDate: expected });
          }
          this.loading = false;
        },
        error: () =>
          (this.error = 'Loans > Approve loan: details could not be loaded. Return to the loan and reopen approval.'),
      });
  }
  private calendarDate(value: any): Date | null {
    if (value instanceof Date && Number.isFinite(value.getTime())) {
      return value;
    }
    if (Array.isArray(value) && value.length === 3) {
      const date = new Date(value[0], value[1] - 1, value[2]);
      return date.getFullYear() === value[0] && date.getMonth() === value[1] - 1 && date.getDate() === value[2]
        ? date
        : null;
    }
    return null;
  }
  setApproveLoanForm(): void {
    this.approveLoanForm = this.formBuilder.group({
      approvedOnDate: [this.settingsService.businessDate, Validators.required],
      expectedDisbursementDate: [null],
      approvedLoanAmount: [this.loanData.approvalAmount, [Validators.required, Validators.min(0.000001)]],
      note: [''],
    });
  }
  submit(): void {
    if (this.saving || this.uncertain || this.loading || !this.canApprove) {
      return;
    }
    this.approveLoanForm.markAllAsTouched();
    if (this.approveLoanForm.invalid) {
      return;
    }
    const value = this.approveLoanForm.getRawValue();
    const approved = this.calendarDate(value.approvedOnDate);
    const expected = value.expectedDisbursementDate ? this.calendarDate(value.expectedDisbursementDate) : null;
    if (
      !approved ||
      approved < this.minDate ||
      (this.maxDate && approved > this.maxDate) ||
      (value.expectedDisbursementDate && (!expected || expected < approved))
    ) {
      this.error =
        'Loans > Approve loan: check Approved on and Expected disbursement. Approval must be within the application/business dates; disbursement cannot precede approval.';
      return;
    }
    if (!Number.isFinite(Number(value.approvedLoanAmount)) || Number(value.approvedLoanAmount) <= 0) {
      this.error = 'Loans > Approve loan > Approved amount: enter a positive amount.';
      return;
    }
    const dateFormat = this.settingsService.dateFormat;
    const data: any = {
      ...value,
      approvedOnDate: this.dateUtils.formatDate(approved, dateFormat),
      dateFormat,
      locale: this.settingsService.language.code,
    };
    if (expected) {
      data.expectedDisbursementDate = this.dateUtils.formatDate(expected, dateFormat);
    } else {
      delete data.expectedDisbursementDate;
    }
    this.error = '';
    this.saving = true;
    this.loanService
      .loanActionButtons(this.loanId, 'approve', data)
      .pipe(
        takeUntil(this.destroyed),
        finalize(() => (this.saving = false)),
      )
      .subscribe({
        next: (response: any) => {
          this.uncertain = true;
          if (response?.rollbackTransaction === true || (!response?.resourceId && response?.commandId)) {
            this.notice =
              'Request submitted for independent approval. The loan is not yet confirmed as approved. Review maker-checker tasks before submitting again.';
          } else if (response?.resourceId) {
            this.router.navigate(['../../general'], { relativeTo: this.route });
          } else {
            this.error =
              'Loans > Approve loan: approval could not be confirmed. Review the loan status before trying again.';
          }
        },
        error: (failure: any) => {
          this.uncertain = !failure?.status || failure.status >= 500;
          const detail = this.uncertain
            ? ''
            : failure?.error?.errors
                ?.map((issue: any) => [issue.parameterName, issue.defaultUserMessage].filter(Boolean).join(': '))
                .join(' ');
          this.error =
            'Loans > Approve loan: ' +
            (detail ||
              (this.uncertain
                ? 'The result could not be confirmed. Review the loan status before trying again.'
                : 'The request was rejected. Check the dates, amount and your approval permission.')) +
            ' Your entries are retained.';
        },
      });
  }
  ngOnDestroy(): void {
    this.destroyed.next();
    this.destroyed.complete();
  }
}
