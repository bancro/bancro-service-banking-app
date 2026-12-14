import { Subject, Subscription } from 'rxjs';
import { finalize, takeUntil } from 'rxjs/operators';
import { Component, OnInit, Input, OnDestroy, Output, EventEmitter } from '@angular/core';
import { UntypedFormGroup, UntypedFormBuilder, Validators, UntypedFormControl } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { LoansService } from 'app/loans/loans.service';
import { SettingsService } from 'app/settings/settings.service';
import { Dates } from 'app/core/utils/dates';
import { AuthenticationService } from 'app/core/authentication/authentication.service';
import { RepaymentFundingService } from './repayment-funding.service';
@Component({
  selector: 'mifosx-make-repayment',
  templateUrl: './make-repayment.component.html',
  styleUrls: ['./make-repayment.component.scss'],
})
export class MakeRepaymentComponent implements OnInit, OnDestroy {
  @Input() dataObject: any;
  @Output() savingChange = new EventEmitter<boolean>();
  isSubmitting = false;
  submitError = '';
  notice = '';
  uncertain = false;
  loanId: string;
  paymentTypes: any;
  showPaymentDetails = false;
  minDate = new Date(2000, 0, 1);
  maxDate = new Date();
  repaymentLoanForm: UntypedFormGroup;
  fundingMode = 'receipt';
  sourceControl = new UntypedFormControl('');
  source: any;
  loan: any;
  loadingSource = false;
  loadingLoan = false;
  fundingError = '';
  private sourceRequest: Subscription;
  private readonly destroyed = new Subject<void>();
  constructor(
    private formBuilder: UntypedFormBuilder,
    private loanService: LoansService,
    private route: ActivatedRoute,
    private router: Router,
    private dateUtils: Dates,
    private settingsService: SettingsService,
    private funding: RepaymentFundingService,
    private auth: AuthenticationService,
  ) {
    this.loanId = this.route.snapshot.params['loanId'];
  }
  get command(): string {
    return this.dataObject?.type?.code?.split('.')[1] || '';
  }
  get canFund(): boolean {
    const grants = this.auth.getCredentials()?.permissions || [];
    return (
      this.command === 'repayment' && (grants.includes('ALL_FUNCTIONS') || grants.includes('CREATE_ACCOUNTTRANSFER'))
    );
  }
  get locked(): boolean {
    return this.isSubmitting || this.uncertain || !!this.notice;
  }
  get canSubmit(): boolean {
    return (
      !this.locked &&
      this.repaymentLoanForm.valid &&
      (this.fundingMode === 'receipt' ||
        (this.canFund && !!this.source && !this.loadingSource && !this.loadingLoan && !this.fundingError))
    );
  }
  ngOnInit() {
    this.maxDate = this.settingsService.businessDate;
    this.repaymentLoanForm = this.formBuilder.group({
      transactionDate: [this.maxDate, Validators.required],
      transactionAmount: [this.dataObject.amount, [Validators.required, Validators.min(0.000001)]],
      externalId: '',
      paymentTypeId: '',
      note: ['', Validators.maxLength(200)],
    });
    this.paymentTypes = this.dataObject.paymentTypeOptions || [];
  }
  ngOnDestroy() {
    this.sourceRequest?.unsubscribe();
    this.destroyed.next();
    this.destroyed.complete();
  }
  changeFunding(mode: string) {
    if (this.locked) {
      return;
    }
    this.fundingMode = mode;
    this.sourceRequest?.unsubscribe();
    this.source = null;
    this.loadingSource = false;
    this.fundingError = '';
    this.sourceControl.setValue('');
    if (mode !== 'account' || !this.canFund) {
      return;
    }
    if (this.loan) {
      this.useLinkedAccount();
      return;
    }
    this.loadingLoan = true;
    this.loanService
      .getLoanAccountResource(this.loanId, 'linkedAccount')
      .pipe(takeUntil(this.destroyed))
      .subscribe({
        next: (loan) => {
          this.loan = loan;
          this.loadingLoan = false;
          if (this.fundingMode === 'account') {
            this.useLinkedAccount();
          }
        },
        error: () => {
          this.loadingLoan = false;
          this.fundingError =
            'Loans / Make repayment / Funding account: loan details could not be loaded. Select the funding method again to retry.';
        },
      });
  }
  useLinkedAccount() {
    if (this.loan?.linkedAccount?.id && !this.locked) {
      this.selectSource(this.loan.linkedAccount);
    }
  }
  selectSource(selection: any) {
    if (this.locked) {
      return;
    }
    this.sourceRequest?.unsubscribe();
    this.source = null;
    this.fundingError = '';
    this.loadingSource = false;
    if (!selection?.id || !this.loan) {
      return;
    }
    this.loadingSource = true;
    this.sourceRequest = this.funding
      .account(selection.id)
      .pipe(takeUntil(this.destroyed))
      .subscribe({
        next: (account) => {
          this.loadingSource = false;
          if (
            !account.status?.active ||
            account.clientId !== this.loan.clientId ||
            account.currency?.code !== this.loan.currency?.code
          ) {
            this.fundingError =
              'Loans / Make repayment / Funding account: select an active savings account belonging to this customer in ' +
              this.loan.currency?.code +
              '.';
            return;
          }
          this.source = account;
        },
        error: () => {
          this.loadingSource = false;
          this.fundingError =
            'Loans / Make repayment / Funding account: account details could not be verified. Check access and select the account again.';
        },
      });
  }
  addPaymentDetails() {
    if (this.locked) {
      return;
    }
    this.showPaymentDetails = !this.showPaymentDetails;
    ['accountNumber', 'checkNumber', 'routingCode', 'receiptNumber', 'bankNumber'].forEach((name) => {
      if (this.showPaymentDetails) {
        this.repaymentLoanForm.addControl(name, new UntypedFormControl(''));
      } else {
        this.repaymentLoanForm.removeControl(name);
      }
    });
  }
  submit() {
    this.repaymentLoanForm.markAllAsTouched();
    if (!this.canSubmit) {
      return;
    }
    const values = { ...this.repaymentLoanForm.value };
    const date = values.transactionDate;
    if (
      !(date instanceof Date) ||
      !Number.isFinite(date.getTime()) ||
      date < this.minDate ||
      date > this.maxDate ||
      !Number.isFinite(Number(values.transactionAmount)) ||
      Number(values.transactionAmount) <= 0
    ) {
      this.submitError =
        'Loans / Make repayment / Date and amount: enter a valid date no later than the business date and a positive amount.';
      return;
    }
    const dateFormat = this.settingsService.dateFormat;
    const locale = this.settingsService.language.code;
    const formattedDate = this.dateUtils.formatDate(date, dateFormat);
    this.submitError = '';
    this.setSaving(true);
    const request =
      this.fundingMode === 'account'
        ? this.funding.repay({
            fromOfficeId: this.loan.clientOfficeId,
            fromClientId: this.source.clientId,
            fromAccountType: 2,
            fromAccountId: this.source.id,
            toOfficeId: this.loan.clientOfficeId,
            toClientId: this.loan.clientId,
            toAccountType: 1,
            toAccountId: Number(this.loanId),
            transferDate: formattedDate,
            transferAmount: Number(values.transactionAmount),
            transferDescription: values.note?.trim() || 'Loan repayment from customer savings',
            dateFormat,
            locale,
          })
        : this.loanService.submitLoanActionButton(
            this.loanId,
            { ...values, transactionDate: formattedDate, dateFormat, locale },
            this.command,
          );
    request
      .pipe(
        takeUntil(this.destroyed),
        finalize(() => this.setSaving(false)),
      )
      .subscribe({
        next: (result: any) => {
          if (result?.rollbackTransaction === true || (!result?.resourceId && result?.commandId)) {
            this.notice =
              'Request submitted for approval. No completed repayment is confirmed yet. Track it in maker-checker tasks.';
          } else if (result?.resourceId) {
            this.notice = 'Repayment recorded. Review the linked transactions.';
            this.router.navigate(['../../transactions'], { relativeTo: this.route });
          } else {
            this.uncertain = true;
            this.submitError =
              'Loans / Make repayment: the response did not confirm a transaction. Check account and loan transactions before submitting again.';
          }
        },
        error: (error: any) => {
          this.uncertain = !error?.status || error.status >= 500 || [408, 409, 429].includes(error.status);
          const detail = error?.error?.errors?.[0];
          this.submitError =
            'Loans / Make repayment' +
            (detail?.parameterName ? ' / ' + detail.parameterName : '') +
            ': ' +
            (this.uncertain
              ? 'The outcome could not be confirmed. Check savings and loan transactions before trying again.'
              : detail?.defaultUserMessage ||
                'The request was rejected. Check the funding account, date, amount and permission.') +
            ' Your entries are retained.';
        },
      });
  }
  private setSaving(value: boolean) {
    this.isSubmitting = value;
    this.savingChange.emit(value);
  }
}
