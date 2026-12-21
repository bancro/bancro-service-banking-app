import { formErrorMessage } from 'app/core/http/request-error-message';
/** Angular Imports */
import { Component, Inject, OnDestroy, OnInit, ChangeDetectionStrategy } from '@angular/core';
import { AbstractControl, UntypedFormBuilder, UntypedFormGroup, Validators } from '@angular/forms';
import { MatDialogRef, MAT_DIALOG_DATA } from '@angular/material/dialog';
import { Subject } from 'rxjs';
import { takeUntil, timeout } from 'rxjs/operators';
import { SettingsService } from 'app/settings/settings.service';
import { FixedDepositsService } from '../../../fixed-deposits.service';

export interface BancroCommandDialogData {
  command: string;
  title: string;
  accountId: string | number;
  bancroDetails?: any;
  activatedOnDate?: number[];
  eventId?: number;
  postedReversal?: boolean;
}

/**
 * Reusable dialog for submitting Bancro commands.
 * Renders fields dynamically based on the command type and keeps the existing
 * generic fixed deposit screen non-breaking.
 */
@Component({
  selector: 'mifosx-bancro-command-dialog',
  templateUrl: './bancro-command-dialog.component.html',
  styleUrls: ['./bancro-command-dialog.component.scss'],
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: false,
})
export class BancroCommandDialogComponent implements OnInit, OnDestroy {
  form: UntypedFormGroup;
  submitting = false;
  locked = false;
  error = '';
  settlementPreview: any = null;
  maximumDate = '';
  minimumDate = '';
  private changed = false;
  private readonly destroyed = new Subject<void>();
  private readonly requestId = crypto.randomUUID();

  /** Pay upfront interest is calculated by the backend, so no amount is required. */
  readonly transactionWithoutAmountCommands = ['payUpfrontInterest'];

  /** Commands that need one amount value. */
  readonly transactionAmountCommands = ['liquidateInterest', 'liquidatePrincipal', 'topupPrincipal'];

  /** Principal + interest liquidation needs separate principal and interest values. */
  readonly principalInterestCommands = ['liquidatePrincipalAndInterest'];

  /** Commands that use the interest-rate-change payload. */
  readonly interestRateCommands = ['changeInterestRate'];

  /** Accounting commands can optionally/mandatorily target a Bancro event id. */
  readonly accountingCommands = ['postAccounting', 'retryAccounting', 'reverseBancroEvent'];

  /** Active non-FD savings/current accounts returned by /bancro-details for funding and payouts. */
  customerFundingAccounts: any[] = [];

  get isTransactionWithoutAmountCommand(): boolean {
    return this.transactionWithoutAmountCommands.includes(this.data.command);
  }

  get isTransactionAmountCommand(): boolean {
    return this.transactionAmountCommands.includes(this.data.command);
  }

  get isPrincipalInterestCommand(): boolean {
    return this.principalInterestCommands.includes(this.data.command);
  }

  get isTransactionDateCommand(): boolean {
    return this.isTransactionWithoutAmountCommand || this.isTransactionAmountCommand || this.isPrincipalInterestCommand;
  }

  get isInterestRateCommand(): boolean {
    return this.interestRateCommands.includes(this.data.command);
  }

  get isTermCommand(): boolean {
    return this.data.command === 'changeTerm';
  }

  get isAccountingCommand(): boolean {
    return this.accountingCommands.includes(this.data.command);
  }

  get requiresFundingAccount(): boolean {
    return this.data.command === 'topupPrincipal';
  }

  get requiresPayoutAccount(): boolean {
    return [
      'payUpfrontInterest',
      'liquidateInterest',
      'liquidatePrincipal',
      'liquidatePrincipalAndInterest',
      'changeInterestRate',
      'changeTerm',
    ].includes(this.data.command);
  }

  get needsSettlementPreview(): boolean {
    return ['liquidatePrincipal', 'liquidatePrincipalAndInterest', 'changeInterestRate', 'changeTerm'].includes(
      this.data.command,
    );
  }

  get requiresEventId(): boolean {
    return this.data.command === 'reverseBancroEvent';
  }

  get isDeleteCommand(): boolean {
    return this.data.command === 'deleteApplication';
  }

  get selectedFundingAccount(): any {
    return this.customerFundingAccounts.find(
      (account) => account.id === this.form?.get('fundingSavingsAccountId')?.value,
    );
  }

  constructor(
    public dialogRef: MatDialogRef<BancroCommandDialogComponent>,
    @Inject(MAT_DIALOG_DATA) public data: BancroCommandDialogData,
    private fb: UntypedFormBuilder,
    private service: FixedDepositsService,
    private settings: SettingsService,
  ) {}

  ngOnInit(): void {
    this.customerFundingAccounts = this.data?.bancroDetails?.customerFundingAccounts || [];
    const date = this.settings.businessDate;
    if (date instanceof Date && Number.isFinite(date.getTime())) {
      this.maximumDate = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(
        date.getDate(),
      ).padStart(2, '0')}`;
    }
    const maturity = this.data.bancroDetails?.maturityDate;
    if (this.maximumDate && /^\d{4}-\d{2}-\d{2}$/.test(maturity) && maturity < this.maximumDate) {
      this.maximumDate = maturity;
    }
    const activation = this.data.activatedOnDate;
    if (Array.isArray(activation) && activation.length === 3) {
      this.minimumDate = `${activation[0]}-${String(activation[1]).padStart(2, '0')}-${String(activation[2]).padStart(
        2,
        '0',
      )}`;
    }
    const dateValidator = (control: AbstractControl) => {
      const value = control.value;
      const parsed = new Date(value + 'T00:00:00Z');
      return this.maximumDate &&
        /^\d{4}-\d{2}-\d{2}$/.test(value) &&
        Number.isFinite(parsed.getTime()) &&
        parsed.toISOString().slice(0, 10) === value &&
        value <= this.maximumDate &&
        (!this.minimumDate || value >= this.minimumDate)
        ? null
        : { businessDate: true };
    };

    if (this.isTransactionDateCommand) {
      this.form = this.fb.group({
        transactionDate: [this.maximumDate, [Validators.required, dateValidator]],
        amount: [null, Validators.min(0.01)],
        principalAmount: [null],
        interestAmount: [null],
        fundingSavingsAccountId: [null],
        payoutSavingsAccountId: [null],
        note: [''],
      });

      if (this.isTransactionAmountCommand) {
        this.form.get('amount').setValidators([Validators.required, Validators.min(0.01)]);
      }
      if (this.isPrincipalInterestCommand) {
        this.form.get('principalAmount').setValidators([Validators.required, Validators.min(0.01)]);
        this.form.get('interestAmount').setValidators([Validators.required, Validators.min(0)]);
      }
      if (this.requiresFundingAccount) {
        this.form.get('fundingSavingsAccountId').setValidators([Validators.required]);
      }
      if (this.requiresPayoutAccount) {
        this.form.get('payoutSavingsAccountId').setValidators([Validators.required]);
      }
      this.form.get('amount').updateValueAndValidity();
      this.form.get('principalAmount').updateValueAndValidity();
      this.form.get('interestAmount').updateValueAndValidity();
      this.form.get('fundingSavingsAccountId').updateValueAndValidity();
      this.form.get('payoutSavingsAccountId').updateValueAndValidity();
    } else if (this.isTermCommand) {
      const maturityValidator = (control: AbstractControl) => {
        const value = control.value;
        const parsed = new Date(value + 'T00:00:00Z');
        return this.maximumDate &&
          /^\d{4}-\d{2}-\d{2}$/.test(value) &&
          Number.isFinite(parsed.getTime()) &&
          parsed.toISOString().slice(0, 10) === value &&
          value > this.maximumDate &&
          value !== maturity
          ? null
          : { maturityDate: true };
      };
      this.form = this.fb.group({
        effectiveDate: [this.maximumDate, [Validators.required, dateValidator]],
        newMaturityDate: ['', [Validators.required, maturityValidator]],
        reason: ['', [Validators.required, Validators.pattern(/\S/)]],
        payoutSavingsAccountId: [null, Validators.required],
      });
    } else if (this.isInterestRateCommand) {
      this.form = this.fb.group({
        effectiveDate: [this.maximumDate, [Validators.required, dateValidator]],
        newAnnualInterestRate: [null, [Validators.required, Validators.min(0.000001)]],
        reason: ['', Validators.required],
        payoutSavingsAccountId: [null, Validators.required],
      });
    } else if (this.isAccountingCommand) {
      this.form = this.fb.group({
        eventId: [
          this.data.eventId ?? null,
          this.requiresEventId
            ? [Validators.required, Validators.min(1), Validators.pattern(/^\d+$/)]
            : [Validators.min(1), Validators.pattern(/^\d+$/)],
        ],
        reason: ['', this.requiresEventId ? [Validators.required, Validators.pattern(/\S/)] : []],
      });
    } else if (this.isDeleteCommand) {
      this.form = this.fb.group({});
    } else {
      this.form = this.fb.group({});
      this.locked = true;
      this.error = 'This action is not supported.';
    }
    this.form.valueChanges.pipe(takeUntil(this.destroyed)).subscribe(() => (this.settlementPreview = null));
  }

  submit(): void {
    if (this.submitting || this.locked) {
      return;
    }
    this.form.markAllAsTouched();
    if (this.form.invalid) {
      return;
    }

    const raw = this.form.value;
    let payload: any = {
      dateFormat: 'yyyy-MM-dd',
      locale: 'en',
      requestId: this.requestId,
    };

    if (this.isTransactionDateCommand) {
      payload = {
        ...payload,
        transactionDate: raw.transactionDate,
        note: raw.note,
      };

      if (this.requiresFundingAccount) {
        payload.fundingSavingsAccountId = raw.fundingSavingsAccountId;
      }
      if (this.requiresPayoutAccount) {
        payload.payoutSavingsAccountId = raw.payoutSavingsAccountId;
      }

      if (this.isTransactionAmountCommand || (this.isTransactionWithoutAmountCommand && raw.amount != null)) {
        payload.amount = raw.amount;
      }
      if (this.isPrincipalInterestCommand) {
        payload.principalAmount = raw.principalAmount;
        payload.interestAmount = raw.interestAmount;
      }
    } else if (this.isTermCommand) {
      payload = {
        ...payload,
        effectiveDate: raw.effectiveDate,
        newMaturityDate: raw.newMaturityDate,
        reason: raw.reason,
        payoutSavingsAccountId: raw.payoutSavingsAccountId,
      };
    } else if (this.isInterestRateCommand) {
      payload = {
        ...payload,
        effectiveDate: raw.effectiveDate,
        newAnnualInterestRate: raw.newAnnualInterestRate,
        reason: raw.reason,
        payoutSavingsAccountId: raw.payoutSavingsAccountId,
      };
    } else if (this.isAccountingCommand) {
      if (raw.eventId) {
        payload.eventId = raw.eventId;
      }
      if (raw.reason) {
        payload.reason = raw.reason;
      }
    }

    const selectedId = this.requiresFundingAccount ? raw.fundingSavingsAccountId : raw.payoutSavingsAccountId;
    if (
      (this.requiresFundingAccount || this.requiresPayoutAccount) &&
      !this.customerFundingAccounts.some((account) => account.id === selectedId)
    ) {
      this.error = 'Select an available customer account.';
      return;
    }
    if ((this.isInterestRateCommand || this.isTermCommand) && !raw.reason.trim()) {
      this.error = 'Enter a reason for the rate change.';
      return;
    }
    if (this.requiresFundingAccount) {
      const available = this.selectedFundingAccount?.availableBalance;
      if (available != null && Number.isFinite(Number(available)) && Number(raw.amount) > Number(available)) {
        this.error = 'The top-up exceeds the funding account’s available balance after holds and required reserves.';
        return;
      }
      const principal = this.data.bancroDetails?.currentPrincipalBalance;
      const minimum = this.data.bancroDetails?.minDepositAmount;
      const maximum = this.data.bancroDetails?.maxDepositAmount;
      if (principal != null && Number.isFinite(Number(principal))) {
        const result = Number(principal) + Number(raw.amount);
        if ((minimum != null && result < Number(minimum)) || (Number(maximum) > 0 && result > Number(maximum))) {
          this.error = 'The resulting principal must be within the product’s minimum and maximum deposit amounts.';
          return;
        }
      }
    }
    this.error = '';
    if (this.needsSettlementPreview) {
      if (!this.settlementPreview) {
        payload.preview = true;
      } else {
        payload.acceptedInterestAdjustment = this.settlementPreview.interestAdjustment;
        payload.acceptedTaxAdjustment = this.settlementPreview.taxAdjustment;
        if (this.isTermCommand) {
          payload.acceptedTermReviewToken = this.settlementPreview.reviewToken;
        }
      }
    }
    this.submitting = true;
    this.dialogRef.disableClose = true;
    const request = this.isDeleteCommand
      ? this.service.deleteFixedDepositsAccount(String(this.data.accountId))
      : this.service.executeBancroCommand(this.data.accountId, this.data.command, payload);
    request.pipe(timeout(30000), takeUntil(this.destroyed)).subscribe({
      next: (response) => {
        this.submitting = false;
        this.dialogRef.disableClose = false;
        if (
          payload.preview &&
          response?.status === 'PREVIEW' &&
          response?.succeeded === true &&
          String(response.resourceId) === String(this.data.accountId) &&
          (!this.isTermCommand ||
            (typeof response.reviewToken === 'string' &&
              /^[a-f0-9]{64}$/.test(response.reviewToken) &&
              response.newMaturityDate === raw.newMaturityDate &&
              ['annualInterestRate', 'penaltyRate', 'chartRate'].every((key) =>
                Number.isFinite(Number(response[key])),
              ))) &&
          ['interestAdjustment', 'taxAdjustment', 'netSettlement', 'interestEntitlement', 'remainingPrincipal'].every(
            (key) => response[key] != null && Number.isFinite(Number(response[key])),
          )
        ) {
          this.settlementPreview = response;
          return;
        }
        if (this.isDeleteCommand && String(response?.resourceId) === String(this.data.accountId)) {
          this.dialogRef.close({ completed: true, message: 'Submitted application deleted.' });
          return;
        }
        if (response?.succeeded === false || response?.alreadyTriggered || response?.status === 'ALREADY_TRIGGERED') {
          this.error = response.message || 'The action was not completed.';
          if (response.status !== 'VALIDATION_FAILED') {
            this.lock('Close this dialog and review the account history before taking another action.');
          }
          return;
        }
        const posted = (item: any) => ['POSTED', 'NOT_REQUIRED', 'REVERSED'].includes(item?.accountingStatus);
        const batch =
          this.isAccountingCommand &&
          String(response?.accountId) === String(this.data.accountId) &&
          Array.isArray(response?.results) &&
          Number.isInteger(response.processed) &&
          response.processed === response.results.length;
        const completed = batch
          ? response.results.every(posted)
          : this.isAccountingCommand
          ? posted(response) && Number(response?.eventId) === Number(raw.eventId) && Number(raw.eventId) > 0
          : response?.succeeded === true &&
            response?.status === 'POSTED' &&
            String(response?.resourceId) === String(this.data.accountId);
        if (!completed) {
          this.error = response?.error || response?.accounting?.error || 'Posting could not be confirmed.';
          this.lock(
            'Review the account history and use Retry accounting for a recorded failed event; do not enter the movement again.',
          );
          return;
        }
        this.changed = true;
        this.dialogRef.close({
          completed: true,
          refresh: true,
          message:
            batch && response.processed === 0
              ? 'No eligible events were found to post.'
              : 'Fixed deposit action completed.',
        });
      },
      error: (error) => {
        this.submitting = false;
        this.dialogRef.disableClose = false;
        this.error = formErrorMessage(error, 'Fixed deposits / ' + this.data.title);
        if (![400, 401, 403, 404, 422].includes(error?.status)) {
          this.lock('The outcome is uncertain. Close this dialog and check the account history before retrying.');
        }
      },
    });
  }

  invalid(name: string): boolean {
    const control = this.form.get(name);
    return !!control && control.invalid && control.touched;
  }
  private lock(message: string): void {
    this.locked = true;
    this.changed = true;
    this.error += ' ' + message;
    this.form.disable();
  }
  cancel(): void {
    if (!this.submitting) {
      this.dialogRef.close({ refresh: this.changed });
    }
  }
  ngOnDestroy(): void {
    this.destroyed.next();
    this.destroyed.complete();
  }
}
