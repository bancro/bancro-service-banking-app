import { Component, Input, OnInit, ChangeDetectionStrategy } from '@angular/core';
import {
  AdvancePaymentAllocationData,
  PaymentAllocation,
} from 'app/products/loan-products/loan-product-stepper/loan-product-payment-strategy-step/payment-allocation-model';

@Component({
  selector: 'mifosx-view-advance-paymeny-allocation',
  templateUrl: './view-advance-paymeny-allocation.component.html',
  styleUrls: ['./view-advance-paymeny-allocation.component.scss'],
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: false,
})
export class ViewAdvancePaymenyAllocationComponent implements OnInit {
  @Input() paymentAllocation: PaymentAllocation;
  @Input() advancePaymentAllocationData: AdvancePaymentAllocationData;

  constructor() {}

  ngOnInit(): void {}

  transactionTypeValue(code: string): string {
    return this.label(code, this.advancePaymentAllocationData?.transactionTypes);
  }

  allocationRuleValue(code: string): string {
    return this.label(code, this.advancePaymentAllocationData?.allocationTypes);
  }

  futureInstallmentRuleValue(code: string): string {
    return this.label(code, this.advancePaymentAllocationData?.futureInstallmentAllocationRules);
  }

  private label(code: string, options?: { code: string; value: string }[]): string {
    const label = options?.find((option) => option.code === code)?.value;
    // Read-only product responses omit template options; retain the stored rule in readable form.
    return (
      label ||
      (code
        ? code
            .replace(/_/g, ' ')
            .toLowerCase()
            .replace(/^./, (value) => value.toUpperCase())
        : '—')
    );
  }
}
