/** Angular Imports */
import {
  Component,
  OnInit,
  OnChanges,
  Input,
  Output,
  EventEmitter,
  OnDestroy,
  ChangeDetectionStrategy,
} from '@angular/core';
import { Subscription } from 'rxjs';
import { LoansService } from '../../loans.service';
import { SettingsService } from '../../../settings/settings.service';

/**
 * Create Loans Account Preview Step
 */
@Component({
  selector: 'mifosx-loans-account-preview-step',
  templateUrl: './loans-account-preview-step.component.html',
  styleUrls: ['./loans-account-preview-step.component.scss'],
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: false,
})
export class LoansAccountPreviewStepComponent implements OnInit, OnChanges, OnDestroy {
  @Input() submissionDisabled = false;

  /** Loans Account Template */
  @Input() loansAccountTemplate: any = [];
  /** Loans Account Product Template */
  @Input() loansAccountProductTemplate: any;
  /** Loans Account Data */
  @Input() loansAccount: any;
  @Input() active = false;
  summary: any = null;
  summaryLoading = false;
  summaryError = '';
  private summaryKey = '';
  private summaryRequest?: Subscription;
  /** Submit Loans Account */
  @Output() submit = new EventEmitter();

  /** Charges Displayed Columns */
  chargesDisplayedColumns: string[] = ['name', 'chargeCalculationType', 'amount', 'chargeTimeType', 'date'];
  /** Overdue Charges Displayed Columns */
  overdueChargesDisplayedColumns: string[] = ['name', 'type', 'amount', 'collectedon'];

  get previewRepaymentStrategy(): string {
    const code = this.loansAccount?.transactionProcessingStrategyCode;
    const options = [
      ...(this.loansAccountProductTemplate?.transactionProcessingStrategyOptions || []),
      ...(this.loansAccountTemplate?.transactionProcessingStrategyOptions || []),
    ];
    const selected = options.find((option: any) => option.code === code);
    return (
      selected?.name ||
      (this.loansAccountProductTemplate?.transactionProcessingStrategyCode === code
        ? this.loansAccountProductTemplate?.transactionProcessingStrategyName
        : '') ||
      code ||
      'Not selected'
    );
  }

  get previewInterestRate(): number | null {
    const value = this.loansAccount?.interestRatePerPeriod;
    return value !== null && value !== undefined && String(value).trim() !== '' && Number.isFinite(Number(value))
      ? Number(value)
      : null;
  }

  get previewInterestBasis(): string {
    const value = this.loansAccount?.interestType;
    return (
      this.loansAccountProductTemplate?.interestTypeOptions?.find((option: any) => option.id === value)?.value ||
      'Basis not provided'
    );
  }

  constructor(
    private loansService: LoansService,
    private settingsService: SettingsService,
  ) {}

  get summaryPrecision(): string {
    const digits = this.loansAccountProductTemplate?.currency?.decimalPlaces;
    const precision = Number.isInteger(digits) && digits >= 0 && digits <= 8 ? digits : 2;
    return `1.${precision}-${precision}`;
  }

  ngOnChanges(): void {
    if (!this.loansAccount || !this.loansAccountProductTemplate) {
      return;
    }
    const key = JSON.stringify([
      this.loansAccount,
      this.loansAccountTemplate?.clientId,
      this.loansAccountTemplate?.group?.id,
      this.loansAccountProductTemplate.calendarOptions,
      this.settingsService.language.code,
      this.settingsService.dateFormat,
    ]);
    if (key !== this.summaryKey) {
      this.summaryRequest?.unsubscribe();
      this.summary = null;
      this.summaryLoading = false;
      this.summaryError = '';
      this.summaryKey = key;
      if (this.active) {
        this.calculateSummary();
      }
    } else if (this.active && !this.summary && !this.summaryLoading && !this.summaryError) {
      this.calculateSummary();
    }
  }

  calculateSummary(): void {
    if (this.summaryLoading) {
      return;
    }
    this.summary = null;
    this.summaryError = '';
    let payload: any;
    try {
      payload = this.loansService.buildLoanRequestPayload(
        this.loansAccount,
        this.loansAccountTemplate,
        this.loansAccountProductTemplate.calendarOptions,
        this.settingsService.language.code,
        this.settingsService.dateFormat,
      );
    } catch {
      this.summaryError =
        'Loan booking / summary: review the required Details and Terms fields, then calculate again. Your entries are retained.';
      return;
    }
    this.summaryLoading = true;
    this.summaryRequest = this.loansService.calculateLoanSchedule(payload).subscribe({
      next: (response: any) => {
        this.summaryLoading = false;
        const fields = [
          'totalPrincipalExpected',
          'totalInterestCharged',
          'totalFeeChargesCharged',
          'totalRepaymentExpected',
        ];
        if (
          !response ||
          fields.some((field) => typeof response[field] !== 'number' || !Number.isFinite(response[field]))
        ) {
          this.summaryError =
            'Loan booking / summary: complete totals were not returned. Calculate again before submitting.';
          return;
        }
        this.summary = response;
      },
      error: (error: any) => {
        this.summaryLoading = false;
        const field = error?.error?.errors?.[0]?.parameterName;
        this.summaryError = `Loan booking / ${
          field || 'summary'
        }: unable to calculate interest. Review the dates, rate and terms, then retry. Your entries are retained.`;
      },
    });
  }

  ngOnInit() {}

  ngOnDestroy(): void {
    this.summaryRequest?.unsubscribe();
  }
}
