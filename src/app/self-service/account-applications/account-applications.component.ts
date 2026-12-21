import { Component, OnDestroy, OnInit, TemplateRef, ViewChild, ChangeDetectionStrategy } from '@angular/core';
import { HttpClient, HttpContext, HttpParams } from '@angular/common/http';
import { MatDialog, MatDialogRef } from '@angular/material/dialog';
import { Subject, Subscription } from 'rxjs';
import { takeUntil, timeout } from 'rxjs/operators';
import { AuthenticationService } from 'app/core/authentication/authentication.service';
import { BANCRO_INLINE_ERRORS } from 'app/core/http/inline-error-context';

@Component({
  selector: 'mifosx-account-applications',
  templateUrl: './account-applications.component.html',
  styleUrls: ['../task-management/task-management.component.scss', './account-applications.component.scss'],
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: false,
})
export class AccountApplicationsComponent implements OnInit, OnDestroy {
  @ViewChild('reviewDialog') reviewDialog: TemplateRef<any>;
  readonly types = [
    { code: 'CLIENT', label: 'Customer profiles' },
    { code: 'SAVINGSACCOUNT', label: 'Savings accounts' },
    { code: 'LOAN', label: 'Loans' },
    { code: 'FIXEDDEPOSITACCOUNT', label: 'Fixed deposits' },
    { code: 'RECURRINGDEPOSITACCOUNT', label: 'Recurring deposits' },
    { code: 'SHAREACCOUNT', label: 'Share subscriptions' },
    { code: 'ACCOUNTTRANSFER', label: 'Queued transfers & contributions' },
  ];
  readonly labels: Record<string, string> = {
    transferPurpose: 'Purpose',
    destinationName: 'Destination name',
    destinationAccountNumber: 'Destination account number',
    transferFee: 'Transfer fee',
    totalDebitAmount: 'Total source debit (including fees)',
    fromAccountId: 'Source account ID',
    toAccountId: 'Destination account ID',
    fromClientId: 'Source customer ID',
    toClientId: 'Destination customer ID',
    transferAmount: 'Transfer amount',
    transferDate: 'Transfer date',
    transferDescription: 'Description',
    clientId: 'Customer ID',
    groupId: 'Group ID',
    productId: 'Product ID',
    officeId: 'Office ID',
    accountNo: 'Account number',
    externalId: 'External reference',
    firstname: 'First name',
    lastname: 'Last name',
    fullname: 'Full name',
    submittedOnDate: 'Submitted on',
    approvedOnDate: 'Approved on',
    expectedDisbursementDate: 'Expected disbursement',
    principal: 'Principal',
    depositAmount: 'Deposit amount',
    fundingSavingsAccountId: 'Funding savings account ID',
    savingsAccountId: 'Dividend savings account ID',
    requestedShares: 'Requested shares',
    unitPrice: 'Price per share',
    purchaseAmount: 'Share purchase amount',
    submittedDate: 'Submitted on',
    applicationDate: 'Share price date',
    mandatoryRecommendedDepositAmount: 'Contribution per installment',
    expectedFirstDepositOnDate: 'First contribution date',
    recurringFrequency: 'Contribution interval',
    recurringFrequencyType: 'Contribution period',
    currencyCode: 'Currency',
    interestRatePerPeriod: 'Interest rate (%)',
    interestRateFrequencyType: 'Rate period',
    nominalAnnualInterestRate: 'Annual interest rate (%)',
    numberOfRepayments: 'Repayment count',
    repaymentEvery: 'Repayment interval',
    repaymentFrequencyType: 'Repayment period',
    depositPeriod: 'Deposit term',
    depositPeriodFrequencyId: 'Deposit period',
    linkedAccountId: 'Linked account ID',
    dateFormat: 'Date format',
    locale: 'Locale',
  };
  type = 'SAVINGSACCOUNT';
  search = '';
  rows: any[] = [];
  total = 0;
  page = 0;
  pageSize = 10;
  loading = false;
  pending = false;
  error = '';
  notice = '';
  decisionError = '';
  correctionNote = '';
  selected: any;
  private readonly endpoint = '/bancro/digital-banking/application-reviews';
  private readonly destroyed = new Subject<void>();
  private request: Subscription;
  private dialogRef: MatDialogRef<any>;

  constructor(
    private http: HttpClient,
    private auth: AuthenticationService,
    private dialog: MatDialog,
  ) {}

  get allowedTypes() {
    const permissions = this.auth.getCredentials()?.permissions || [];
    return this.types.filter(
      (item) =>
        permissions.includes('ALL_FUNCTIONS') ||
        permissions.includes('ALL_FUNCTIONS_READ') ||
        permissions.includes('READ_' + item.code),
    );
  }
  get canRead(): boolean {
    return this.allowedTypes.some((item) => item.code === this.type);
  }
  get firstRow(): number {
    return this.total ? this.page * this.pageSize + 1 : 0;
  }
  get lastRow(): number {
    return Math.min((this.page + 1) * this.pageSize, this.total);
  }
  get changeKeys(): string[] {
    return Object.keys(this.selected?.changes || {}).filter(
      (key) => !!this.labels[key] && !['dateFormat', 'locale'].includes(key),
    );
  }
  isContribution(row: any): boolean {
    return row?.entity === 'ACCOUNTTRANSFER' && row?.changes?.transferPurpose === 'RECURRING_CONTRIBUTION';
  }
  displayChange(key: string): string {
    const value = this.selected?.changes?.[key];
    if (key === 'transferPurpose') {
      return value === 'RECURRING_CONTRIBUTION' ? 'Recurring-deposit contribution' : 'Internal transfer';
    }
    if (
      [
        'recurringFrequencyType',
        'interestRateFrequencyType',
        'repaymentFrequencyType',
        'depositPeriodFrequencyId',
      ].includes(key)
    ) {
      const periods: Record<string, string> = {
        '0': 'Days',
        '1': 'Weeks',
        '2': 'Months',
        '3': 'Years',
        '4': 'Whole loan term',
      };
      return periods[String(value)] || 'Period unavailable';
    }
    return value == null ? '—' : String(value);
  }
  get canCorrect(): boolean {
    const permissions = this.auth.getCredentials()?.permissions || [];
    return (
      this.canRead &&
      this.selected?.canDecide &&
      !!this.selected?.digitalApplicationId &&
      ['SAVINGSACCOUNT', 'LOAN', 'FIXEDDEPOSITACCOUNT', 'RECURRINGDEPOSITACCOUNT', 'SHAREACCOUNT'].includes(
        this.selected.entity,
      ) &&
      (permissions.includes('ALL_FUNCTIONS') || permissions.includes('CREATE_' + this.selected.entity + '_CHECKER'))
    );
  }

  ngOnInit() {
    if (!this.canRead && this.allowedTypes.length) {
      this.type = this.allowedTypes[0].code;
    }
    this.load();
  }
  load(reset: boolean = false) {
    if (this.pending) {
      return;
    }
    this.request?.unsubscribe();
    if (reset) {
      this.page = 0;
    }
    this.rows = [];
    this.total = 0;
    this.error = '';
    this.loading = false;
    if (!this.canRead) {
      this.error = 'You do not have permission to review this account type.';
      return;
    }
    this.loading = true;
    const params = new HttpParams()
      .set('type', this.type)
      .set('offset', String(this.page * this.pageSize))
      .set('limit', String(this.pageSize))
      .set('search', this.search.trim());
    this.request = this.http
      .get<any>(this.endpoint, { params, context: new HttpContext().set(BANCRO_INLINE_ERRORS, true) })
      .pipe(timeout(30000), takeUntil(this.destroyed))
      .subscribe({
        next: (result) => {
          this.rows = result.pageItems || [];
          this.total = result.totalFilteredRecords || 0;
          this.loading = false;
          if (this.page > 0 && !this.rows.length && this.page * this.pageSize >= this.total) {
            this.page = Math.max(0, Math.ceil(this.total / this.pageSize) - 1);
            this.load();
          }
        },
        error: () => {
          this.loading = false;
          this.error = 'Account applications could not be loaded. Refresh to retry.';
        },
      });
  }
  move(delta: number) {
    if (this.loading || this.pending || this.page + delta < 0 || (this.page + delta) * this.pageSize >= this.total) {
      return;
    }
    this.page += delta;
    this.load();
  }
  review(row: any) {
    if (this.pending || !this.canRead) {
      return;
    }
    this.selected = row;
    this.correctionNote = '';
    this.decisionError = '';
    this.dialogRef = this.dialog.open(this.reviewDialog, {
      width: '760px',
      maxWidth: 'calc(100vw - 32px)',
      maxHeight: 'calc(100vh - 32px)',
      panelClass: 'bancro-form-dialog',
      autoFocus: 'dialog',
      disableClose: true,
    });
  }
  close() {
    if (this.pending) {
      return;
    }
    this.dialogRef?.close();
    this.selected = null;
    this.decisionError = '';
  }
  decide(command: 'approve' | 'reject') {
    if (command === 'approve' && this.selected?.missingKycRequirements?.length) {
      return;
    }
    if (!this.canRead || !this.selected?.canDecide || this.pending || this.decisionError) {
      return;
    }
    this.pending = true;
    const isTransfer = this.selected.entity === 'ACCOUNTTRANSFER';
    const params = new HttpParams().set('type', this.selected.entity).set('command', command);
    this.http
      .post(
        this.endpoint + '/' + this.selected.id,
        {},
        { params, context: new HttpContext().set(BANCRO_INLINE_ERRORS, true) },
      )
      .pipe(timeout(60000), takeUntil(this.destroyed))
      .subscribe({
        next: () => {
          this.pending = false;
          this.close();
          this.notice = isTransfer
            ? command === 'approve'
              ? 'Internal transfer approved and posted.'
              : 'Internal transfer rejected; no funds moved.'
            : command === 'approve'
            ? 'Application command approved. Account lifecycle rules still apply.'
            : 'Application command rejected.';
          this.load();
        },
        error: () => {
          this.pending = false;
          this.decisionError =
            'Decision could not be confirmed. Close and refresh before retrying; the request may have changed.';
        },
      });
  }
  requestCorrection() {
    const note = this.correctionNote.trim();
    if (!this.canCorrect || this.pending || this.decisionError || note.length < 10 || note.length > 1000) {
      return;
    }
    this.pending = true;
    const productTypes: Record<string, string> = {
      LOAN: 'LOAN',
      FIXEDDEPOSITACCOUNT: 'FIXED_DEPOSIT',
      RECURRINGDEPOSITACCOUNT: 'RECURRING_DEPOSIT',
      SHAREACCOUNT: 'SHARES',
    };
    const correctionUrl =
      this.selected.entity === 'SAVINGSACCOUNT'
        ? '/bancro/digital-banking/savings-applications/' + this.selected.digitalApplicationId + '/correction'
        : '/bancro/digital-banking/product-applications/' +
          productTypes[this.selected.entity] +
          '/' +
          this.selected.digitalApplicationId +
          '/correction';
    this.http
      .post(
        correctionUrl,
        { revision: this.selected.digitalApplicationRevision, note },
        { context: new HttpContext().set(BANCRO_INLINE_ERRORS, true) },
      )
      .pipe(timeout(60000), takeUntil(this.destroyed))
      .subscribe({
        next: () => {
          this.pending = false;
          this.close();
          this.notice =
            'Application returned for correction. The customer can review the reason and submit a corrected request.';
          this.load();
        },
        error: () => {
          this.pending = false;
          this.decisionError =
            'Correction could not be confirmed. Your reason is preserved. Close and refresh before retrying.';
        },
      });
  }
  ngOnDestroy() {
    this.request?.unsubscribe();
    this.destroyed.next();
    this.destroyed.complete();
    this.dialogRef?.close();
  }
}
