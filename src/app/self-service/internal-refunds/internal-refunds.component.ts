import { Component, OnDestroy, OnInit, ChangeDetectionStrategy } from '@angular/core';
import { HttpClient, HttpContext, HttpParams } from '@angular/common/http';
import { Subject } from 'rxjs';
import { takeUntil, timeout } from 'rxjs/operators';
import { AuthenticationService } from 'app/core/authentication/authentication.service';
import { BANCRO_INLINE_ERRORS } from 'app/core/http/inline-error-context';

@Component({
  selector: 'mifosx-internal-refunds',
  templateUrl: './internal-refunds.component.html',
  styleUrls: ['../task-management/task-management.component.scss', './internal-refunds.component.scss'],
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: false,
})
export class InternalRefundsComponent implements OnInit, OnDestroy {
  rows: any[] = [];
  total = 0;
  page = 0;
  status = 'PENDING';
  loading = false;
  pending = false;
  selected: any;
  reason = '';
  transferId = '';
  proposalReason = '';
  error = '';
  notice = '';
  uncertain = false;
  private readonly base = '/bancro/digital-banking/internal-transfer-refunds';
  private readonly end = new Subject<void>();
  constructor(
    private http: HttpClient,
    private auth: AuthenticationService,
  ) {}
  has(permission: string) {
    const p = this.auth.getCredentials()?.permissions || [];
    return p.includes('ALL_FUNCTIONS') || p.includes(permission);
  }
  get canRead() {
    return this.has('READ_ACCOUNTTRANSFER') || this.has('ALL_FUNCTIONS_READ');
  }
  get canPropose() {
    return this.canRead && this.has('UNDOTRANSACTION_SAVINGSACCOUNT');
  }
  get canDecide() {
    return (
      this.canRead &&
      this.has('UNDOTRANSACTION_SAVINGSACCOUNT_CHECKER') &&
      this.selected?.state === 'PENDING' &&
      this.selected?.amount != null &&
      Number.isFinite(Number(this.auth.getCredentials()?.userId)) &&
      Number(this.selected.maker_id) !== Number(this.auth.getCredentials()?.userId) &&
      !this.uncertain
    );
  }
  get first() {
    return this.total ? this.page * 10 + 1 : 0;
  }
  get last() {
    return Math.min(this.page * 10 + 10, this.total);
  }
  ngOnInit() {
    this.load();
  }
  load(reset: boolean = false) {
    if (this.pending || this.loading) {
      return;
    }
    if (reset) {
      this.page = 0;
    }
    this.error = '';
    this.rows = [];
    this.total = 0;
    if (!this.canRead) {
      this.error = 'Transfer refunds: you do not have permission to view this queue.';
      return;
    }
    this.loading = true;
    const params = new HttpParams()
      .set('status', this.status)
      .set('offset', String(this.page * 10))
      .set('limit', '10');
    this.http
      .get<any>(this.base, { params, context: new HttpContext().set(BANCRO_INLINE_ERRORS, true) })
      .pipe(timeout(30000), takeUntil(this.end))
      .subscribe({
        next: (value) => {
          this.rows = value.pageItems || [];
          this.total = value.totalFilteredRecords || 0;
          this.loading = false;
          if (this.page > 0 && this.first > this.total) {
            this.page--;
            this.load();
          }
        },
        error: () => {
          this.loading = false;
          this.error = 'Transfer refunds: unable to load requests. Refresh to retry.';
        },
      });
  }
  move(delta: number) {
    if (this.loading || this.pending || this.page + delta < 0 || (this.page + delta) * 10 >= this.total) {
      return;
    }
    this.page += delta;
    this.load();
  }
  review(id: string) {
    if (!this.canRead || this.pending || this.loading) {
      return;
    }
    this.loading = true;
    this.error = '';
    this.http
      .get<any>(this.base + '/' + encodeURIComponent(id), {
        context: new HttpContext().set(BANCRO_INLINE_ERRORS, true),
      })
      .pipe(timeout(30000), takeUntil(this.end))
      .subscribe({
        next: (value) => {
          this.selected = value;
          this.reason = '';
          this.uncertain = false;
          this.loading = false;
        },
        error: () => {
          this.loading = false;
          this.error = 'Transfer refunds: unable to refresh this request. Your note has been preserved.';
        },
      });
  }
  propose() {
    if (
      !this.canPropose ||
      this.pending ||
      this.loading ||
      this.uncertain ||
      !this.transferId.trim() ||
      !this.valid(this.proposalReason)
    ) {
      return;
    }
    this.send(
      this.base,
      { transferId: this.transferId.trim(), reason: this.proposalReason.trim() },
      'Refund request saved for an independent checker. No money has moved.',
    );
  }
  decide(decision: string) {
    if (
      !this.canDecide ||
      this.pending ||
      this.loading ||
      !this.valid(this.reason) ||
      !['approve', 'reject'].includes(decision)
    ) {
      return;
    }
    this.send(
      this.base + '/' + encodeURIComponent(this.selected.id) + '/decision',
      { decision, reason: this.reason.trim() },
      decision === 'approve'
        ? 'Refund completed through the core ledger, including the original fee.'
        : 'Refund rejected. No money has moved.',
    );
  }
  valid(note: string) {
    return !!note.trim() && note.length <= 500 && !/[\x00-\x1f\x7f]/.test(note);
  }
  private send(url: string, body: any, success: string) {
    this.pending = true;
    this.error = '';
    this.notice = '';
    this.http
      .post<any>(url, body, { context: new HttpContext().set(BANCRO_INLINE_ERRORS, true) })
      .pipe(timeout(30000), takeUntil(this.end))
      .subscribe({
        next: (value) => {
          this.selected = value;
          this.pending = false;
          this.notice = success;
          this.reason = '';
          this.proposalReason = '';
          this.uncertain = false;
          this.load();
        },
        error: () => {
          this.pending = false;
          this.uncertain = true;
          this.error =
            'Transfer refunds: the result could not be confirmed. Your notes are preserved. Refresh the request before trying a decision again; for a new request, check the queue first.';
        },
      });
  }
  ngOnDestroy() {
    this.end.next();
    this.end.complete();
  }
}
