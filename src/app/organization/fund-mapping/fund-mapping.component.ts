import { Component, OnDestroy, OnInit, ChangeDetectionStrategy } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { Subject } from 'rxjs';
import { finalize, takeUntil, timeout } from 'rxjs/operators';
import { OrganizationService } from '../organization.service';

interface Comparison {
  enabled: boolean;
  operator: string;
  minimum: number | null;
  maximum: number | null;
  value: number | null;
}
@Component({
  selector: 'mifosx-fund-mapping',
  templateUrl: './fund-mapping.component.html',
  styleUrls: ['./fund-mapping.component.scss'],
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: false,
})
export class FundMappingComponent implements OnInit, OnDestroy {
  products: any[] = [];
  offices: any[] = [];
  productIds: number[] = [];
  officeIds: number[] = [];
  selectedStatuses: string[] = [];
  dateType = '';
  fromDate = '';
  toDate = '';
  amount = this.emptyComparison();
  percentage = this.emptyComparison();
  readonly operators = [
    { value: 'between', label: 'Between' },
    { value: '>=', label: 'At least' },
    { value: '<=', label: 'At most' },
    { value: '>', label: 'Greater than' },
    { value: '<', label: 'Less than' },
    { value: '=', label: 'Exactly' },
  ];
  readonly statuses = [
    { value: 'active', label: 'Active' },
    { value: 'overpaid', label: 'Overpaid' },
    { value: 'closed', label: 'Closed (obligations met)' },
    { value: 'writeoff', label: 'Closed (written off)' },
  ];
  readonly dates = [
    { value: 'approvalDate', label: 'Approval date' },
    { value: 'createdDate', label: 'Creation date' },
    { value: 'disbursalDate', label: 'Disbursement date' },
  ];
  rows: any[] = [];
  loaded = false;
  loading = false;
  searching = false;
  searched = false;
  error = '';
  query = '';
  page = 0;
  pageSize = 10;
  sortKey = 'officeName';
  descending = false;
  searchedScope = '';
  private destroyed = new Subject<void>();
  constructor(
    private route: ActivatedRoute,
    private service: OrganizationService,
  ) {}
  private emptyComparison(): Comparison {
    return { enabled: false, operator: 'between', minimum: null, maximum: null, value: null };
  }
  ngOnInit(): void {
    this.route.data
      .pipe(takeUntil(this.destroyed))
      .subscribe((data) => this.acceptTemplate(data.advanceSearchTemplate));
  }
  acceptTemplate(data: any): void {
    this.loaded = false;
    if (
      !data ||
      !Array.isArray(data.loanProducts) ||
      !Array.isArray(data.offices) ||
      [...data.loanProducts, ...data.offices].some(
        (x) => !Number.isSafeInteger(x.id) || x.id <= 0 || typeof x.name !== 'string',
      )
    ) {
      this.error = 'Search options could not be read. Reload the options before continuing.';
      return;
    }
    this.products = data.loanProducts.map((x: any) => ({ ...x }));
    this.offices = data.offices.map((x: any) => ({ ...x }));
    this.loaded = true;
  }
  reloadOptions(): void {
    if (this.loading || this.searching) {
      return;
    }
    this.loading = true;
    this.error = '';
    this.service
      .getAdvanceSearchTemplate()
      .pipe(
        timeout(30000),
        takeUntil(this.destroyed),
        finalize(() => (this.loading = false)),
      )
      .subscribe({
        next: (data) => this.acceptTemplate(data),
        error: () => (this.error = 'Search options are unavailable. Try again.'),
      });
  }
  toggleSelection(kind: 'productIds' | 'officeIds', id: number, checked: boolean): void {
    if (this.searching || this.loading) {
      return;
    }
    const allowed = kind === 'productIds' ? this.products : this.offices;
    if (!allowed.some((x) => x.id === id)) {
      return;
    }
    this[kind] = checked ? Array.from(new Set([...this[kind], id])) : this[kind].filter((x) => x !== id);
  }
  toggleStatus(value: string, checked: boolean): void {
    if (this.searching || this.loading || !this.statuses.some((x) => x.value === value)) {
      return;
    }
    this.selectedStatuses = checked
      ? Array.from(new Set([...this.selectedStatuses, value]))
      : this.selectedStatuses.filter((x) => x !== value);
  }
  private nonnegative(value: any): boolean {
    return typeof value === 'number' && Number.isFinite(value) && value >= 0;
  }
  comparisonValid(c: Comparison): boolean {
    return (
      !c.enabled ||
      (this.operators.some((x) => x.value === c.operator) &&
        (c.operator === 'between'
          ? this.nonnegative(c.minimum) && this.nonnegative(c.maximum) && c.minimum <= c.maximum
          : this.nonnegative(c.value)))
    );
  }
  private validDate(value: string): boolean {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) {
      return false;
    }
    const date = new Date(value + 'T00:00:00Z');
    return !Number.isNaN(date.getTime()) && date.toISOString().slice(0, 10) === value;
  }
  get valid(): boolean {
    return (
      this.loaded &&
      this.selectedStatuses.every((value) => this.statuses.some((x) => x.value === value)) &&
      this.productIds.every((id) => this.products.some((x) => x.id === id)) &&
      this.officeIds.every((id) => this.offices.some((x) => x.id === id)) &&
      (!this.dateType ||
        (this.dates.some((x) => x.value === this.dateType) &&
          this.validDate(this.fromDate) &&
          this.validDate(this.toDate) &&
          this.fromDate <= this.toDate)) &&
      this.comparisonValid(this.amount) &&
      this.comparisonValid(this.percentage)
    );
  }
  payload(): any {
    const result: any = {
      entities: ['loans'],
      locale: 'en',
      dateFormat: 'yyyy-MM-dd',
      includeOutstandingAmount: this.amount.enabled,
      includeOutStandingAmountPercentage: this.percentage.enabled,
    };
    if (this.selectedStatuses.length) {
      result.loanStatus = [...this.selectedStatuses];
    }
    if (this.productIds.length) {
      result.loanProducts = [...this.productIds];
    }
    if (this.officeIds.length) {
      result.offices = [...this.officeIds];
    }
    if (this.dateType) {
      Object.assign(result, { loanDateOption: this.dateType, loanFromDate: this.fromDate, loanToDate: this.toDate });
    }
    if (this.amount.enabled) {
      result.outstandingAmountCondition = this.amount.operator;
      Object.assign(
        result,
        this.amount.operator === 'between'
          ? { minOutstandingAmount: this.amount.minimum, maxOutstandingAmount: this.amount.maximum }
          : { outstandingAmount: this.amount.value },
      );
    }
    if (this.percentage.enabled) {
      result.outStandingAmountPercentageCondition = this.percentage.operator;
      Object.assign(
        result,
        this.percentage.operator === 'between'
          ? {
              minOutStandingAmountPercentage: this.percentage.minimum,
              maxOutStandingAmountPercentage: this.percentage.maximum,
            }
          : { outStandingAmountPercentage: this.percentage.value },
      );
    }
    return result;
  }
  get resultsStale(): boolean {
    return this.searched && this.searchedScope !== JSON.stringify(this.payload());
  }
  search(): void {
    if (!this.valid || this.loading || this.searching) {
      return;
    }
    const payload = this.payload();
    this.searching = true;
    this.error = '';
    this.rows = [];
    this.searched = false;
    this.page = 0;
    this.query = '';
    this.service
      .retrieveAdvanceSearchResults(payload)
      .pipe(
        timeout(30000),
        takeUntil(this.destroyed),
        finalize(() => (this.searching = false)),
      )
      .subscribe({
        next: (rows) => {
          if (
            !Array.isArray(rows) ||
            rows.some(
              (x) =>
                typeof x.officeName !== 'string' ||
                typeof x.loanProductName !== 'string' ||
                !Number.isSafeInteger(x.count) ||
                x.count < 0 ||
                typeof x.loanOutStanding !== 'number' ||
                !Number.isFinite(x.loanOutStanding) ||
                typeof x.percentage !== 'number' ||
                !Number.isFinite(x.percentage),
            )
          ) {
            this.error = 'The summary response could not be read. Run the search again.';
            return;
          }
          this.rows = rows.map((x) => ({ ...x }));
          this.searchedScope = JSON.stringify(payload);
          this.searched = true;
        },
        error: () => (this.error = 'The loan summary could not be loaded. Check your connection and try again.'),
      });
  }
  reset(): void {
    if (this.searching || this.loading) {
      return;
    }
    this.productIds = [];
    this.officeIds = [];
    this.selectedStatuses = [];
    this.dateType = '';
    this.fromDate = '';
    this.toDate = '';
    this.amount = this.emptyComparison();
    this.percentage = this.emptyComparison();
    this.rows = [];
    this.searched = false;
    this.error = '';
    this.page = 0;
    this.query = '';
  }
  get filtered(): any[] {
    const q = this.query.trim().toLowerCase();
    return this.rows
      .filter((x) => [x.officeName, x.loanProductName].some((v) => v.toLowerCase().includes(q)))
      .sort((a, b) => {
        const left = a[this.sortKey],
          right = b[this.sortKey];
        return (
          (this.descending ? -1 : 1) *
          (typeof left === 'number' ? left - right : String(left).localeCompare(String(right)))
        );
      });
  }
  get visibleRows(): any[] {
    return this.filtered.slice(this.page * this.pageSize, (this.page + 1) * this.pageSize);
  }
  get totalPages(): number {
    return Math.max(1, Math.ceil(this.filtered.length / this.pageSize));
  }
  sort(key: string): void {
    if (!['officeName', 'loanProductName', 'count', 'loanOutStanding', 'percentage'].includes(key)) {
      return;
    }
    this.descending = this.sortKey === key ? !this.descending : false;
    this.sortKey = key;
    this.page = 0;
  }
  ngOnDestroy(): void {
    this.destroyed.next();
    this.destroyed.complete();
  }
}
