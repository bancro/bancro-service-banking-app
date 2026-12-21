import { Component, OnDestroy, OnInit, ChangeDetectionStrategy } from '@angular/core';
import { HttpClient, HttpContext, HttpParams } from '@angular/common/http';
import { Subject } from 'rxjs';
import { takeUntil, timeout } from 'rxjs/operators';
import { AuthenticationService } from 'app/core/authentication/authentication.service';
import { BANCRO_INLINE_ERRORS } from 'app/core/http/inline-error-context';
@Component({
  selector: 'mifosx-scheduled-payments',
  templateUrl: './scheduled-payments.component.html',
  styleUrls: ['../task-management/task-management.component.scss', './scheduled-payments.component.scss'],
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: false,
})
export class ScheduledPaymentsComponent implements OnInit, OnDestroy {
  rows: any[] = [];
  total = 0;
  offset = 0;
  limit = 20;
  loading = false;
  detailLoading = false;
  error = '';
  detail: any;
  private end = new Subject<void>();
  private generation = 0;
  private detailGeneration = 0;
  constructor(
    private http: HttpClient,
    private auth: AuthenticationService,
  ) {}
  get canRead() {
    const permissions = this.auth.getCredentials()?.permissions || [];
    return ['ALL_FUNCTIONS', 'ALL_FUNCTIONS_READ', 'READ_BANCRO_PAYMENT'].some((p) => permissions.includes(p));
  }
  ngOnInit() {
    this.load();
  }
  private options() {
    return { context: new HttpContext().set(BANCRO_INLINE_ERRORS, true) };
  }
  load() {
    if (!this.canRead) {
      return;
    }
    const generation = ++this.generation;
    ++this.detailGeneration;
    this.loading = true;
    this.detailLoading = false;
    this.error = '';
    this.detail = null;
    this.http
      .get<any>('/bancro/digital-banking/nip/schedules', {
        ...this.options(),
        params: new HttpParams().set('offset', this.offset).set('limit', this.limit),
      })
      .pipe(timeout(15000), takeUntil(this.end))
      .subscribe({
        next: (data) => {
          if (generation !== this.generation) {
            return;
          }
          this.rows = data.pageItems || [];
          this.total = data.totalFilteredRecords || 0;
          this.loading = false;
        },
        error: () => {
          if (generation !== this.generation) {
            return;
          }
          this.loading = false;
          this.rows = [];
          this.total = 0;
          this.error = 'Scheduled payments > List: unable to load schedules. Check your access and retry.';
        },
      });
  }
  select(row: any) {
    if (!this.canRead) {
      return;
    }
    const generation = ++this.detailGeneration;
    this.detailLoading = true;
    this.detail = null;
    this.error = '';
    this.http
      .get<any>('/bancro/digital-banking/nip/schedules/' + encodeURIComponent(row.id), this.options())
      .pipe(timeout(15000), takeUntil(this.end))
      .subscribe({
        next: (data) => {
          if (generation !== this.detailGeneration) {
            return;
          }
          this.detail = data;
          this.detailLoading = false;
        },
        error: () => {
          if (generation !== this.detailGeneration) {
            return;
          }
          this.detailLoading = false;
          this.error = 'Scheduled payments > Details: unable to load this schedule. Retry from the list.';
        },
      });
  }
  page(delta: number) {
    if (this.loading) {
      return;
    }
    const next = this.offset + delta * this.limit;
    if (next < 0 || next >= this.total) {
      return;
    }
    this.offset = next;
    this.load();
  }
  label(state: string) {
    return (state || 'Unknown')
      .toLowerCase()
      .replace(/_/g, ' ')
      .replace(/^./, (c) => c.toUpperCase());
  }
  ngOnDestroy() {
    this.end.next();
    this.end.complete();
  }
}
