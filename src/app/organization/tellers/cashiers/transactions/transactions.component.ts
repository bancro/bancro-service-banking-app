import { Component, OnInit, OnDestroy, ChangeDetectionStrategy } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { UntypedFormControl } from '@angular/forms';
import { Subject, Subscription } from 'rxjs';
import { takeUntil, finalize, timeout } from 'rxjs/operators';
import { OrganizationService } from 'app/organization/organization.service';
@Component({
  selector: 'mifosx-transactions',
  templateUrl: './transactions.component.html',
  styleUrls: ['./transactions.component.scss'],
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: false,
})
export class TransactionsComponent implements OnInit, OnDestroy {
  currencySelector = new UntypedFormControl('');
  cashierId: string;
  tellerId: string;
  cashierData: any;
  currencyData: any[] = [];
  rows: any[] = [];
  total = 0;
  page = 0;
  pageSize = 10;
  loading = false;
  error = '';
  private request: Subscription;
  private destroyed = new Subject<void>();
  constructor(
    private organizationService: OrganizationService,
    private route: ActivatedRoute,
  ) {}
  ngOnInit(): void {
    this.tellerId = this.route.parent?.parent?.parent?.snapshot.params['id'];
    this.cashierId = this.route.parent?.snapshot.params['id'];
    this.currencySelector.valueChanges.pipe(takeUntil(this.destroyed)).subscribe(() => {
      this.page = 0;
      this.load();
    });
    this.route.data.pipe(takeUntil(this.destroyed)).subscribe((data) => {
      this.currencyData = data.currencies?.selectedCurrencyOptions || [];
      this.currencySelector.setValue(this.currencyData[0]?.code || '');
    });
  }
  load(): void {
    this.request?.unsubscribe();
    this.rows = [];
    this.cashierData = null;
    this.total = 0;
    this.error = '';
    const code = this.currencySelector.value;
    if (!this.tellerId || !this.cashierId || !this.currencyData.some((x) => x.code === code)) {
      this.loading = false;
      this.error = 'Select an available currency to load cashier transactions.';
      return;
    }
    this.loading = true;
    this.request = this.organizationService
      .getCashierSummaryAndTransactions(this.tellerId, this.cashierId, code, this.page * this.pageSize, this.pageSize)
      .pipe(
        timeout(30000),
        finalize(() => (this.loading = false)),
      )
      .subscribe({
        next: (response) => {
          const history = response?.cashierTransactions;
          if (
            String(response?.cashierId) !== this.cashierId ||
            String(response?.tellerId) !== this.tellerId ||
            !Array.isArray(history?.pageItems) ||
            !Number.isSafeInteger(history?.totalFilteredRecords) ||
            history.totalFilteredRecords < 0
          ) {
            this.error = 'The cashier transaction response could not be verified. Refresh to try again.';
            return;
          }
          this.cashierData = response;
          this.rows = history.pageItems;
          this.total = history.totalFilteredRecords;
        },
        error: () => (this.error = 'Cashier transactions could not be loaded. Refresh to try again.'),
      });
  }
  move(delta: number): void {
    if (this.loading || this.page + delta < 0 || (this.page + delta) * this.pageSize >= this.total) {
      return;
    }
    this.page += delta;
    this.load();
  }
  resize(value: any): void {
    const size = Number(value);
    if (![10, 25, 50, 100].includes(size)) {
      return;
    }
    this.pageSize = size;
    this.page = 0;
    this.load();
  }
  get first(): number {
    return this.rows.length ? this.page * this.pageSize + 1 : 0;
  }
  get last(): number {
    return this.page * this.pageSize + this.rows.length;
  }
  ngOnDestroy(): void {
    this.request?.unsubscribe();
    this.destroyed.next();
    this.destroyed.complete();
  }
}
