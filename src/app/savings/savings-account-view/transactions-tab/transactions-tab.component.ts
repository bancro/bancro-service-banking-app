/** Angular Imports */
import { Component, OnInit, ViewChild, ChangeDetectionStrategy } from '@angular/core';
import { MatPaginator } from '@angular/material/paginator';
import { MatSort } from '@angular/material/sort';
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
  /** Savings Account Status */
  status: any;
  /** Transactions Data */
  transactionsData: any;
  /** Columns to be displayed in transactions table. */
  displayedColumns: string[] = ['id', 'date', 'transactionType', 'debit', 'credit', 'restricted', 'balance', 'actions'];
  /** Data source for transactions table. */
  dataSource: MatTableDataSource<any>;
  @ViewChild(MatPaginator, { static: true }) paginator: MatPaginator;
  @ViewChild(MatSort, { static: true }) sort: MatSort;

  accountWithTransactions = false;

  /**
   * Retrieves savings account data from `resolve`.
   * @param {ActivatedRoute} route Activated Route.
   */
  constructor(
    private route: ActivatedRoute,
    private router: Router,
  ) {
    this.route.parent.parent.data.subscribe((data: { savingsAccountData: any }) => {
      this.transactionsData = data.savingsAccountData.transactions?.filter((transaction: any) => !transaction.reversed);
      this.setLedgerBalances(data.savingsAccountData.summary?.accountBalance);
      this.status = data.savingsAccountData.status.value;
    });
  }

  /** The legacy runningBalance can include holds. Reconcile ledger rows to the account's posted balance. */
  private setLedgerBalances(accountBalance: number): void {
    if (accountBalance == null || !Number.isFinite(Number(accountBalance))) {
      return;
    }
    let balance = Number(accountBalance);
    const dateKey = (transaction: any) =>
      (transaction.date || []).map((part: number) => String(part).padStart(2, '0')).join('-');
    const newestFirst = [...(this.transactionsData || [])].sort(
      (a, b) => dateKey(b).localeCompare(dateKey(a)) || b.id - a.id,
    );
    const balances = new Map<number, number>();
    for (const transaction of newestFirst) {
      balances.set(transaction.id, balance);
      if (this.isCredit(transaction.transactionType)) {
        balance -= Number(transaction.amount);
      } else if (this.isDebit(transaction.transactionType) && !transaction.transactionType.escheat) {
        balance += Number(transaction.amount);
      }
    }
    this.transactionsData = (this.transactionsData || []).map((transaction: any) => ({
      ...transaction,
      ledgerBalance: balances.get(transaction.id),
    }));
  }

  ngOnInit() {
    this.dataSource = new MatTableDataSource(this.transactionsData);
    this.accountWithTransactions = this.transactionsData && this.transactionsData.length > 0;
    this.dataSource.paginator = this.paginator;
    this.dataSource.sort = this.sort;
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
      transactionType.withholdTax === true ||
      transactionType.escheat === true
    );
  }

  /**
   * Checks transaction status.
   */
  isRestriction(type: any): boolean {
    return type?.amountHold === true || type?.amountRelease === true;
  }

  isCredit(type: any): boolean {
    return type?.deposit === true || type?.interestPosting === true || type?.dividendPayout === true;
  }

  canRelease(transaction: any): boolean {
    return (
      transaction.transactionType?.amountHold === true && !transaction.reversed && !transaction.releaseTransactionId
    );
  }

  checkStatus() {
    if (
      this.status === 'Active' ||
      this.status === 'Closed' ||
      this.status === 'Transfer in progress' ||
      this.status === 'Transfer on hold' ||
      this.status === 'Premature Closed' ||
      this.status === 'Matured'
    ) {
      return true;
    }
    return false;
  }

  /**
   * Show Transactions Details
   * @param transactionsData Transactions Data
   */
  showTransactions(transactionsData: any) {
    if (transactionsData.transfer) {
      const clientId = this.route.snapshot.pathFromRoot.map((part) => part.paramMap.get('clientId')).find(Boolean);
      this.router.navigate([
        '/clients',
        clientId,
        'standing-instructions',
        'account-transfers',
        transactionsData.transfer.id,
      ]);
    } else {
      this.router.navigate([transactionsData.id, 'general'], { relativeTo: this.route });
    }
  }

  /**
   * Stops the propagation to view pages.
   * @param $event Mouse Event
   */
  routeEdit($event: MouseEvent) {
    $event.stopPropagation();
  }
}
