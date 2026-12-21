import { Component, EventEmitter, Input, OnInit, Output, ChangeDetectionStrategy } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { repaymentScheduleCsv } from './repayment-schedule-csv';

@Component({
  selector: 'mifosx-repayment-schedule-tab',
  templateUrl: './repayment-schedule-tab.component.html',
  styleUrls: ['./repayment-schedule-tab.component.scss'],
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: false,
})
export class RepaymentScheduleTabComponent implements OnInit {
  /** Currency Code */
  @Input() currencyCode: string;
  /** Loan Repayment Schedule to be Edited */
  @Input() forEditing = false;
  /** Loan Repayment Schedule Details Data */
  @Input() repaymentScheduleDetails: any = null;
  loanDetailsDataRepaymentSchedule: any = [];
  loanData: any = null;
  downloadError = '';

  /** Stores if there is any waived amount */
  isWaived: boolean;
  /** Columns to be displayed in original schedule table. */
  displayedColumns: string[] = [
    'number',
    'days',
    'date',
    'paiddate',
    'check',
    'balanceOfLoan',
    'principalDue',
    'interest',
    'fees',
    'penalties',
    'due',
    'paid',
    'inadvance',
    'late',
    'waived',
    'outstanding',
  ];
  /** Columns to be displayed in editable schedule table. */
  displayedColumnsEdit: string[] = ['number', 'date', 'balanceOfLoan', 'principalDue', 'interest', 'fees', 'due'];

  /** Form functions event */
  @Output() editPeriod = new EventEmitter();

  /**
   * Retrieves the loans with associations data from `resolve`.
   * @param {ActivatedRoute} route Activated Route.
   */
  constructor(private route: ActivatedRoute) {
    this.route.parent.data.subscribe((data: { loanDetailsData: any }) => {
      if (data.loanDetailsData) {
        this.currencyCode = data.loanDetailsData.currency.code;
        this.loanData = data.loanDetailsData;
      }
      this.loanDetailsDataRepaymentSchedule = data.loanDetailsData ? data.loanDetailsData.repaymentSchedule : [];
    });
  }

  ngOnInit() {
    if (this.repaymentScheduleDetails == null) {
      this.repaymentScheduleDetails = this.loanDetailsDataRepaymentSchedule;
    }
    this.isWaived = this.repaymentScheduleDetails.totalWaived > 0;
  }

  installmentStyle(installment: any): string {
    if (installment.isAdditional) {
      return 'additional';
    }
    return '';
  }
  downloadRepayment() {
    this.downloadError = '';
    let url: string;
    try {
      const csv = repaymentScheduleCsv(this.repaymentScheduleDetails, this.currencyCode);
      url = URL.createObjectURL(new Blob([csv], { type: 'text/csv;charset=utf-8;' }));
      const link = document.createElement('a');
      link.href = url;
      link.download = `repayment_schedule_${String(this.loanData?.id || 'preview').replace(
        /[^a-zA-Z0-9_-]/g,
        '_',
      )}.csv`;
      document.body.appendChild(link);
      try {
        link.click();
      } finally {
        link.remove();
      }
    } catch (error) {
      this.downloadError = 'Unable to download the schedule. Please try again.';
    } finally {
      if (url) {
        setTimeout(() => URL.revokeObjectURL(url), 1000);
      }
    }
  }
}
