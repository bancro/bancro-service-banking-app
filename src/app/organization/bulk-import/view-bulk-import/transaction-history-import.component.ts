import { Component, Input, OnDestroy, ChangeDetectionStrategy } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Subject } from 'rxjs';
import { timeout, takeUntil, finalize } from 'rxjs/operators';
import { formErrorMessage } from 'app/core/http/request-error-message';
@Component({
  selector: 'mifosx-transaction-history-import',
  templateUrl: './transaction-history-import.component.html',
  styleUrls: ['./view-bulk-import.component.scss'],
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: false,
})
export class TransactionHistoryImportComponent implements OnDestroy {
  @Input() kind = 'savings';
  file: File;
  preview: any;
  busy = false;
  confirmed = false;
  error = '';
  success = '';
  accountNumber = '';
  records: any[] = [];
  searched = false;
  private destroyed = new Subject<void>();
  constructor(private http: HttpClient) {}
  private path(action: string): string {
    return `/bancro/transaction-history-imports/${this.kind}/${action}`;
  }
  private fail(error: any): void {
    this.error = formErrorMessage(error, 'Operations / Historical transaction import');
  }
  choose(event: Event): void {
    this.file = (event.target as HTMLInputElement).files?.[0];
    this.preview = null;
    this.confirmed = false;
    this.error = '';
    this.success = '';
    if (this.file && (!/\.csv$/i.test(this.file.name) || this.file.size > 5 * 1024 * 1024 || !this.file.size)) {
      this.error = 'Choose a non-empty CSV file up to 5 MB.';
      this.file = null;
    }
  }
  template(): void {
    this.busy = true;
    this.http
      .skipErrorHandler()
      .get(this.path('template'), { responseType: 'blob' })
      .pipe(
        timeout(30000),
        takeUntil(this.destroyed),
        finalize(() => (this.busy = false)),
      )
      .subscribe({
        next: (blob) => {
          const url = URL.createObjectURL(blob),
            a = document.createElement('a');
          a.href = url;
          a.download = 'Bancro-history-only.csv';
          a.click();
          setTimeout(() => URL.revokeObjectURL(url), 1000);
        },
        error: (e) => this.fail(e),
      });
  }
  private body(): FormData {
    const f = new FormData();
    f.append('file', this.file);
    f.append('confirmHistoryOnly', String(this.confirmed));
    return f;
  }
  validate(): void {
    if (!this.file || this.busy) {
      return;
    }
    this.busy = true;
    this.preview = null;
    this.error = '';
    this.success = '';
    this.confirmed = false;
    this.http
      .skipErrorHandler()
      .post(this.path('preview'), this.body())
      .pipe(
        timeout(60000),
        takeUntil(this.destroyed),
        finalize(() => (this.busy = false)),
      )
      .subscribe({ next: (r) => (this.preview = r), error: (e) => this.fail(e) });
  }
  save(): void {
    if (this.busy || !this.preview?.valid || !this.confirmed) {
      return;
    }
    this.busy = true;
    this.error = '';
    this.http
      .skipErrorHandler()
      .post<any>(this.path('commit'), this.body())
      .pipe(
        timeout(60000),
        takeUntil(this.destroyed),
        finalize(() => (this.busy = false)),
      )
      .subscribe({
        next: (r) => {
          this.success = `${r.saved} historical records saved; ${r.skipped} identical records skipped. Balances and accounting are unchanged.`;
          this.preview = null;
          this.file = null;
          this.confirmed = false;
        },
        error: (e) => this.fail(e),
      });
  }
  load(): void {
    if (!this.accountNumber.trim() || this.busy) {
      return;
    }
    this.busy = true;
    this.error = '';
    this.records = [];
    this.searched = false;
    this.http
      .skipErrorHandler()
      .get<any[]>(this.path('records'), { params: new HttpParams().set('accountNumber', this.accountNumber.trim()) })
      .pipe(
        timeout(30000),
        takeUntil(this.destroyed),
        finalize(() => (this.busy = false)),
      )
      .subscribe({
        next: (r) => {
          this.records = r;
          this.searched = true;
        },
        error: (e) => this.fail(e),
      });
  }
  ngOnDestroy(): void {
    this.destroyed.next();
    this.destroyed.complete();
  }
}
