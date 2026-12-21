/** Angular Imports */
import { Component, OnInit, ChangeDetectionStrategy } from '@angular/core';
import { MatTableDataSource } from '@angular/material/table';
import { ActivatedRoute, Router } from '@angular/router';

/**
 * Transactions Tab Component.
 */
@Component({
  selector: 'mifosx-transactions-tab',
  templateUrl: './transactions-tab.component.html',
  styleUrls: ['./transactions-tab.component.scss'],
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: false,
})
export class TransactionsTabComponent implements OnInit {
  /** Fixed Deposits Account Status */
  status: any;
  amountFormat = '1.2-2';
  /** Transactions Data */
  transactionsData: any;
  /** Columns to be displayed in transactions table. */
  displayedColumns: string[] = ['id', 'transactionDate', 'transactionType', 'debit', 'credit', 'balance'];
  /** Data source for transactions table. */
  dataSource: MatTableDataSource<any>;

  /**
   * Retrieves fixed deposits account data from `resolve`.
   * @param {ActivatedRoute} route Activated Route.
   * @param {Router} router Router
   */
  constructor(
    private route: ActivatedRoute,
    private router: Router,
  ) {
    this.route.parent.data.subscribe((data: { fixedDepositsAccountData: any }) => {
      this.transactionsData = data.fixedDepositsAccountData.transactions;
      this.status = data.fixedDepositsAccountData.status.value;
      const decimals = data.fixedDepositsAccountData.currency?.decimalPlaces ?? 2;
      this.amountFormat = `1.${decimals}-${decimals}`;
    });
  }

  ngOnInit() {
    this.dataSource = new MatTableDataSource(this.transactionsData);
  }

  /**
   * Checks if transaction is debit.
   * @param {any} transactionType Transaction Type
   */
  isDebit(transactionType: any) {
    return (
      transactionType.withdrawal === true ||
      transactionType.feeDeduction === true ||
      transactionType.overdraftInterest === true ||
      transactionType.withholdTax === true
    );
  }

  debitAmount(transaction: any): number | null {
    const amount = Number(transaction.amount);
    const debit = amount < 0 ? !this.isDebit(transaction.transactionType) : this.isDebit(transaction.transactionType);
    return debit ? Math.abs(amount) : null;
  }

  creditAmount(transaction: any): number | null {
    return this.debitAmount(transaction) === null ? Math.abs(Number(transaction.amount)) : null;
  }

  transactionLabel(transaction: any): string {
    if (Number(transaction.amount) < 0) {
      if (transaction.transactionType.withholdTax || transaction.transactionType.id === 18) {
        return 'Withholding tax refund';
      }
      if (transaction.transactionType.interestPosting || transaction.transactionType.id === 3) {
        return 'Prepaid interest recovery';
      }
    }
    return transaction.transactionType.value;
  }

  /**
   * Show Transactions Details
   * @param {any} transactionsData Transactions Data
   */
  showTransactions(transactionsData: any) {
    if (transactionsData.transfer) {
      this.router.navigate([`account-transfers/account-transfers/${transactionsData.transfer.id}`], {
        relativeTo: this.route,
      });
    } else {
      this.router.navigate([transactionsData.id], { relativeTo: this.route });
    }
  }
}
