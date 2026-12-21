import { Component, OnDestroy, ChangeDetectionStrategy } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { Subscription } from 'rxjs';

@Component({
  selector: 'mifosx-general-tab',
  templateUrl: './general-tab.component.html',
  styleUrls: ['./general-tab.component.scss'],
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: false,
})
export class GeneralTabComponent implements OnDestroy {
  loanDetails: any;
  currencyCode: string;
  showAdjustments = false;
  summaryRows: { label: string; values: (number | null | undefined)[] }[] = [];
  readonly summaryHeadings = ['Original', 'Paid', 'Waived', 'Written off', 'Outstanding', 'Overdue'];
  readonly metrics = [
    { label: 'Expected repayment', key: 'totalExpectedRepayment', icon: 'file-alt' },
    { label: 'Repaid to date', key: 'totalRepayment', icon: 'check-circle' },
    { label: 'Outstanding balance', key: 'totalOutstanding', icon: 'chart-bar' },
    { label: 'Overdue amount', key: 'totalOverdue', icon: 'clock' },
  ];
  private readonly routeSubscription: Subscription;

  constructor(route: ActivatedRoute) {
    this.routeSubscription = route.parent.data.subscribe((data: { loanDetailsData: any }) => {
      this.loanDetails = data.loanDetailsData;
      this.currencyCode = this.loanDetails.currency.code;
      this.showAdjustments = (this.loanDetails.transactions || []).some(
        (transaction: any) => transaction.type?.code === 'loanTransactionType.chargeback',
      );
      this.buildSummary();
    });
  }

  private buildSummary() {
    const s = this.loanDetails.summary;
    this.summaryRows = s
      ? [
          {
            label: 'Principal',
            values: [
              s.principalDisbursed,
              s.principalPaid,
              s.principalWaived ?? 0,
              s.principalWrittenOff,
              s.principalOutstanding,
              s.principalOverdue,
            ],
          },
          {
            label: 'Interest',
            values: [
              s.interestCharged,
              s.interestPaid,
              s.interestWaived,
              s.interestWrittenOff,
              s.interestOutstanding,
              s.interestOverdue,
            ],
          },
          {
            label: 'Fees',
            values: [
              s.feeChargesCharged,
              s.feeChargesPaid,
              s.feeChargesWaived,
              s.feeChargesWrittenOff,
              s.feeChargesOutstanding,
              s.feeChargesOverdue,
            ],
          },
          {
            label: 'Penalties',
            values: [
              s.penaltyChargesCharged,
              s.penaltyChargesPaid,
              s.penaltyChargesWaived,
              s.penaltyChargesWrittenOff,
              s.penaltyChargesOutstanding,
              s.penaltyChargesOverdue,
            ],
          },
          {
            label: 'Total',
            values: [
              s.totalExpectedRepayment,
              s.totalRepayment,
              s.totalWaived,
              s.totalWrittenOff,
              s.totalOutstanding,
              s.totalOverdue,
            ],
          },
        ]
      : [];
    if (this.showAdjustments) {
      this.summaryRows.forEach((row) =>
        row.values.splice(1, 0, row.label === 'Principal' || row.label === 'Total' ? s.principalAdjustments ?? 0 : 0),
      );
    }
  }

  get headings(): string[] {
    return this.showAdjustments
      ? ['Original', 'Credit adjustments', ...this.summaryHeadings.slice(1)]
      : this.summaryHeadings;
  }

  get approved(): boolean {
    const status = this.loanDetails.status;
    return (
      !!status &&
      !status.pendingApproval &&
      ![100, 400, 500].includes(status.id) &&
      !['Submitted and pending approval', 'Withdrawn by applicant', 'Rejected'].includes(status.value)
    );
  }

  get disbursed(): boolean {
    return !!this.loanDetails.timeline?.actualDisbursementDate;
  }

  ngOnDestroy() {
    this.routeSubscription.unsubscribe();
  }
}
