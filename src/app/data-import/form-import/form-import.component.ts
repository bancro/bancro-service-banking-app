import { formErrorMessage } from 'app/core/http/request-error-message';
import { Component, OnDestroy, OnInit, ChangeDetectionStrategy } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { ActivatedRoute } from '@angular/router';
import { Subject } from 'rxjs';
import { finalize, takeUntil, timeout } from 'rxjs/operators';

@Component({
  selector: 'mifosx-form-import',
  templateUrl: './form-import.component.html',
  styleUrls: ['./form-import.component.scss'],
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: false,
})
export class FormImportComponent implements OnInit, OnDestroy {
  catalog: any[] = [];
  table = '';
  schema: any;
  file: File;
  mode = 'CREATE';
  preview: any;
  history: any[] = [];
  pending: any[] = [];
  review: any;
  reviewNote = '';
  get approvalRequired(): boolean {
    return !!this.schema?.[this.mode === 'CREATE' ? 'createApprovalRequired' : 'updateApprovalRequired'];
  }
  error = '';
  success = '';
  busy = false;
  confirmUpdate = false;
  entityId = '';
  private key = '';
  private readonly destroyed = new Subject<void>();
  constructor(
    private http: HttpClient,
    private route: ActivatedRoute,
  ) {}
  ngOnInit(): void {
    const query = this.route.snapshot.queryParamMap;
    this.entityId = query.get('entityId') || '';
    this.http
      .skipErrorHandler()
      .get<any[]>('/bancro/form-imports')
      .pipe(timeout(30000), takeUntil(this.destroyed))
      .subscribe({
        next: (data) => {
          this.catalog = data;
          const requested = query.get('datatable');
          if (requested && data.some((item) => item.name === requested)) {
            this.table = requested;
            this.select();
          }
        },
        error: (error) => this.fail(error),
      });
  }
  private path(action: string): string {
    return `/bancro/form-imports/${encodeURIComponent(this.table)}/${action}`;
  }
  private fail(error: any): void {
    this.error = formErrorMessage(error, 'Operations / Form import') + ' Your selected file is retained.';
  }
  select(): void {
    this.schema = null;
    this.file = null;
    this.reset();
    this.history = [];
    this.pending = [];
    this.review = null;
    this.mode = 'CREATE';
    if (!this.table) {
      return;
    }
    this.busy = true;
    this.http
      .skipErrorHandler()
      .get(this.path('schema'))
      .pipe(
        timeout(30000),
        takeUntil(this.destroyed),
        finalize(() => (this.busy = false)),
      )
      .subscribe({
        next: (data) => {
          this.schema = data;
          this.refreshHistory();
          this.refreshPending();
        },
        error: (error) => this.fail(error),
      });
  }
  reset(): void {
    this.preview = null;
    this.error = '';
    this.success = '';
    this.confirmUpdate = false;
    this.key = '';
  }
  choose(event: Event): void {
    this.reset();
    this.file = (event.target as HTMLInputElement).files?.[0];
    if (this.file && (!/\.(csv|xlsx)$/i.test(this.file.name) || this.file.size > 5 * 1024 * 1024 || !this.file.size)) {
      this.error = 'Choose a non-empty CSV or XLSX file no larger than 5 MB.';
      this.file = null;
    }
  }
  private download(blob: Blob, name: string): void {
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = name;
    link.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }
  template(format: string): void {
    if (this.busy) {
      return;
    }
    this.error = '';
    this.busy = true;
    let params = new HttpParams().set('format', format);
    if (this.entityId) {
      params = params.set('entityId', this.entityId);
    }
    this.http
      .skipErrorHandler()
      .get(this.path('template'), { params, responseType: 'blob' })
      .pipe(
        timeout(30000),
        takeUntil(this.destroyed),
        finalize(() => (this.busy = false)),
      )
      .subscribe({
        next: (blob) => this.download(blob, `Bancro-form-template.${format}`),
        error: (error) => this.fail(error),
      });
  }
  private body(): FormData {
    const data = new FormData();
    data.append('file', this.file);
    data.append('mode', this.mode);
    return data;
  }
  validate(): void {
    if (!this.file || this.busy) {
      return;
    }
    this.error = '';
    this.success = '';
    this.preview = null;
    this.confirmUpdate = false;
    this.busy = true;
    this.http
      .skipErrorHandler()
      .post(this.path('preview'), this.body())
      .pipe(
        timeout(60000),
        takeUntil(this.destroyed),
        finalize(() => (this.busy = false)),
      )
      .subscribe({
        next: (data) => {
          this.preview = data;
          this.key = crypto.randomUUID();
        },
        error: (error) => this.fail(error),
      });
  }
  save(): void {
    if (this.busy || !this.preview?.valid || (this.mode === 'UPDATE' && !this.confirmUpdate)) {
      return;
    }
    this.error = '';
    this.busy = true;
    const data = this.body();
    data.append('schemaVersion', this.preview.schemaVersion);
    data.append('idempotencyKey', this.key);
    data.append('confirmUpdate', String(this.confirmUpdate));
    this.http
      .skipErrorHandler()
      .post<any>(this.path('commit'), data)
      .pipe(
        timeout(120000),
        takeUntil(this.destroyed),
        finalize(() => (this.busy = false)),
      )
      .subscribe({
        next: (result) => {
          this.success = `${result.rows} entries: ${
            result.status === 'PENDING'
              ? 'awaiting independent approval; no records changed'
              : result.status === 'REJECTED'
              ? 'batch rejected; no records changed'
              : 'saved successfully'
          }${result.replayed ? ' (existing receipt; no duplicate submission)' : ''}. Receipt: ${result.id}`;
          this.preview = null;
          this.file = null;
          this.refreshHistory();
        },
        error: (error) => this.fail(error),
      });
  }
  refreshHistory(): void {
    this.http
      .skipErrorHandler()
      .get<any[]>(this.path('history'))
      .pipe(timeout(30000), takeUntil(this.destroyed))
      .subscribe({ next: (data) => (this.history = data), error: () => (this.history = []) });
  }
  refreshPending(): void {
    if (!this.schema?.canReview) {
      return;
    }
    this.http
      .skipErrorHandler()
      .get<any[]>(this.path('pending'))
      .pipe(timeout(30000), takeUntil(this.destroyed))
      .subscribe({ next: (data) => (this.pending = data), error: (error) => this.fail(error) });
  }
  openReview(id: string): void {
    if (this.busy) {
      return;
    }
    this.busy = true;
    this.error = '';
    this.review = null;
    this.reviewNote = '';
    this.http
      .skipErrorHandler()
      .get(this.path(`review/${encodeURIComponent(id)}`))
      .pipe(
        timeout(30000),
        takeUntil(this.destroyed),
        finalize(() => (this.busy = false)),
      )
      .subscribe({ next: (data) => (this.review = data), error: (error) => this.fail(error) });
  }
  decide(approve: boolean): void {
    if (this.busy || !this.review || !this.reviewNote.trim()) {
      return;
    }
    this.busy = true;
    this.error = '';
    this.http
      .skipErrorHandler()
      .post<any>(this.path(`review/${encodeURIComponent(this.review.id)}`), { approve, note: this.reviewNote.trim() })
      .pipe(
        timeout(120000),
        takeUntil(this.destroyed),
        finalize(() => (this.busy = false)),
      )
      .subscribe({
        next: (result) => {
          this.success =
            result.status === 'APPLIED'
              ? `${result.rows} entries approved and saved.`
              : 'Batch rejected. No records changed.';
          this.review = null;
          this.refreshPending();
          this.refreshHistory();
        },
        error: (error) => this.fail(error),
      });
  }
  errorsCsv(): void {
    const cell = (value: any): string =>
      `"${String(value ?? '')
        .replace(/^[=+@-]/, '\'$&')
        .replace(/"/g, '""')}"`;
    const lines = [
      ['Row', 'Field', 'Correction'],
      ...this.preview.errors.map((item: any) => [item.row, item.field, item.message]),
    ];
    this.download(
      new Blob(['\uFEFF' + lines.map((row) => row.map(cell).join(',')).join('\r\n')], {
        type: 'text/csv;charset=utf-8',
      }),
      'Bancro-import-corrections.csv',
    );
  }
  ngOnDestroy(): void {
    this.destroyed.next();
    this.destroyed.complete();
  }
}
