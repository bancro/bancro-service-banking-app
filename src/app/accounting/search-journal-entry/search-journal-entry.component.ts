import { Component, OnDestroy, OnInit, ChangeDetectionStrategy } from '@angular/core';
import { UntypedFormBuilder, UntypedFormGroup } from '@angular/forms';
import { ActivatedRoute } from '@angular/router';
import { Subject, Subscription } from 'rxjs';
import { finalize, takeUntil, timeout } from 'rxjs/operators';
import { AccountingService } from '../accounting.service';
import { SettingsService } from 'app/settings/settings.service';
import { closureDate } from '../closing-entries/closure-date';
@Component({
  selector: 'mifosx-search-journal-entry',
  templateUrl: './search-journal-entry.component.html',
  styleUrls: ['./search-journal-entry.component.scss'],
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: false,
})
export class SearchJournalEntryComponent implements OnInit, OnDestroy {
  form: UntypedFormGroup;
  offices: any[] = [];
  accounts: any[] = [];
  rows: any[] = [];
  total = 0;
  page = 0;
  pageSize = 10;
  loading = false;
  error = '';
  sortField = 'id';
  direction = 'desc';
  maxDate = '';
  maxSubmittedDate = closureDate(new Date());
  readonly date = closureDate;
  private filters: any[] = [];
  private request: Subscription;
  private destroyed = new Subject<void>();
  constructor(
    private service: AccountingService,
    private settings: SettingsService,
    private route: ActivatedRoute,
    private fb: UntypedFormBuilder,
  ) {
    this.form = this.fb.group(this.defaults());
    route.data.pipe(takeUntil(this.destroyed)).subscribe((data) => {
      this.offices = data.offices || [];
      this.accounts = data.glAccounts || [];
    });
  }
  private defaults(): any {
    const end = this.settings.businessDate;
    const start = end instanceof Date && Number.isFinite(end.getTime()) ? new Date(end) : new Date();
    start.setDate(start.getDate() - 30);
    this.maxDate = closureDate(end);
    return {
      officeId: '',
      glAccountId: '',
      entryOrigin: '',
      transactionId: '',
      fromDate: closureDate(start),
      toDate: this.maxDate,
      submittedOnDateFrom: '',
      submittedOnDateTo: '',
    };
  }
  ngOnInit(): void {
    this.search();
  }
  search(): void {
    this.error = '';
    const value = this.form.value;
    for (const [key, options] of [
      ['officeId', this.offices],
      ['glAccountId', this.accounts],
    ] as [string, any[]][]) {
      if (value[key] && !options.some((option) => String(option.id) === String(value[key]))) {
        this.error = 'Choose an office and GL account from the available options.';
        return;
      }
    }
    for (const [from, to, max] of [
      ['fromDate', 'toDate', this.maxDate],
      ['submittedOnDateFrom', 'submittedOnDateTo', this.maxSubmittedDate],
    ]) {
      if (
        [from, to].some(
          (key) => value[key] && (!closureDate(value[key]) || value[key] < '2000-01-01' || (max && value[key] > max)),
        ) ||
        (value[from] && value[to] && value[from] > value[to])
      ) {
        this.error = 'Choose valid date ranges with the start on or before the end.';
        return;
      }
    }
    if (!['', 'manual', 'system'].includes(value.entryOrigin)) {
      this.error = 'Choose a valid entry origin.';
      return;
    }
    this.filters = Object.entries(value)
      .filter(([key, item]) => key !== 'entryOrigin' && item !== '' && item !== null)
      .map(([type, item]) => ({ type, value: typeof item === 'string' ? item.trim() : item }));
    this.filters.push(
      { type: 'dateFormat', value: 'yyyy-MM-dd' },
      { type: 'locale', value: this.settings.language.code },
    );
    if (value.entryOrigin) {
      this.filters.push({
        type: value.entryOrigin === 'manual' ? 'manualEntriesOnly' : 'systemEntriesOnly',
        value: true,
      });
    }
    this.page = 0;
    this.load();
  }
  reset(): void {
    this.form.reset(this.defaults());
    this.sortField = 'id';
    this.direction = 'desc';
    this.search();
  }
  load(): void {
    this.request?.unsubscribe();
    this.loading = true;
    this.error = '';
    this.rows = [];
    this.total = 0;
    this.request = this.service
      .getJournalEntries(this.filters, this.sortField, this.direction, this.page * this.pageSize, this.pageSize)
      .pipe(
        timeout(30000),
        takeUntil(this.destroyed),
        finalize(() => (this.loading = false)),
      )
      .subscribe({
        next: (result: any) => {
          this.rows = result?.pageItems || [];
          this.total = result?.totalFilteredRecords || 0;
        },
        error: () =>
          (this.error = 'Journal entries could not be loaded. Check your connection and access, then search again.'),
      });
  }
  sort(field: string): void {
    if (!['id', 'transactionId', 'transactionDate', 'glAccountCode', 'amount'].includes(field)) {
      return;
    }
    this.direction = this.sortField === field && this.direction === 'asc' ? 'desc' : 'asc';
    this.sortField = field;
    this.page = 0;
    this.load();
  }
  get start(): number {
    return this.total ? this.page * this.pageSize + 1 : 0;
  }
  get end(): number {
    return Math.min((this.page + 1) * this.pageSize, this.total);
  }
  changePageSize(value: string): void {
    const size = Number(value);
    if (![10, 25, 50, 100].includes(size)) {
      return;
    }
    this.pageSize = size;
    this.page = 0;
    this.load();
  }
  previous(): void {
    if (this.page > 0 && !this.loading) {
      this.page--;
      this.load();
    }
  }
  next(): void {
    if (this.end < this.total && !this.loading) {
      this.page++;
      this.load();
    }
  }
  ngOnDestroy(): void {
    this.destroyed.next();
    this.destroyed.complete();
  }
}
