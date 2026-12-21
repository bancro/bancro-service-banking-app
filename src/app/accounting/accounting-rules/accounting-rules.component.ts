import { Component, OnDestroy, ChangeDetectionStrategy } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { Subject } from 'rxjs';
import { takeUntil } from 'rxjs/operators';
@Component({
  selector: 'mifosx-accounting-rules',
  templateUrl: './accounting-rules.component.html',
  styleUrls: ['./accounting-rules.component.scss'],
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: false,
})
export class AccountingRulesComponent implements OnDestroy {
  rows: any[] = [];
  filtered: any[] = [];
  query = '';
  page = 0;
  pageSize = 10;
  sortField = 'name';
  ascending = true;
  private destroyed = new Subject<void>();
  constructor(private route: ActivatedRoute) {
    route.data.pipe(takeUntil(this.destroyed)).subscribe((data) => {
      this.rows = (data.accountingRules || []).map((rule: any) => ({
        ...rule,
        debitText: this.postingText(rule, 'debit'),
        creditText: this.postingText(rule, 'credit'),
      }));
      this.applyFilter(this.query);
    });
  }
  postingText(rule: any, side: string): string {
    const accounts = rule[side + 'Accounts'] || [];
    const tags = rule[side + 'Tags'] || [];
    return accounts.length
      ? accounts.map((item: any) => [item.glCode, item.name].filter(Boolean).join(' · ')).join(', ')
      : tags
          .map((item: any) => item.tag?.name)
          .filter(Boolean)
          .join(', ') || '—';
  }
  applyFilter(query: string): void {
    this.query = query;
    const term = query.trim().toLowerCase();
    this.filtered = this.rows.filter((row) =>
      [row.name, row.officeName, row.debitText, row.creditText].some((value) =>
        String(value || '')
          .toLowerCase()
          .includes(term),
      ),
    );
    this.page = 0;
    this.sortRows();
  }
  sort(field: string): void {
    this.ascending = this.sortField === field ? !this.ascending : true;
    this.sortField = field;
    this.sortRows();
  }
  private sortRows(): void {
    this.filtered.sort(
      (a, b) =>
        String(a[this.sortField] || '').localeCompare(String(b[this.sortField] || ''), undefined, { numeric: true }) *
        (this.ascending ? 1 : -1),
    );
  }
  get visibleRows(): any[] {
    return this.filtered.slice(this.page * this.pageSize, (this.page + 1) * this.pageSize);
  }
  get start(): number {
    return this.filtered.length ? this.page * this.pageSize + 1 : 0;
  }
  get end(): number {
    return Math.min((this.page + 1) * this.pageSize, this.filtered.length);
  }
  changePageSize(value: string): void {
    this.pageSize = Number(value);
    this.page = 0;
  }
  previous(): void {
    if (this.page > 0) {
      this.page--;
    }
  }
  next(): void {
    if (this.end < this.filtered.length) {
      this.page++;
    }
  }
  ngOnDestroy(): void {
    this.destroyed.next();
    this.destroyed.complete();
  }
}
