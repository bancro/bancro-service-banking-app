import { Component, OnDestroy, OnInit, TemplateRef, ViewChild, ChangeDetectionStrategy } from '@angular/core';
import { MatDialog } from '@angular/material/dialog';
import { HttpClient, HttpContext, HttpParams } from '@angular/common/http';
import { Subject, Subscription } from 'rxjs';
import { takeUntil, timeout } from 'rxjs/operators';
import { AuthenticationService } from 'app/core/authentication/authentication.service';
import { BANCRO_INLINE_ERRORS } from 'app/core/http/inline-error-context';

@Component({
  selector: 'mifosx-email-deliveries',
  templateUrl: './email-deliveries.component.html',
  styleUrls: ['./email-deliveries.component.scss'],
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: false,
})
export class EmailDeliveriesComponent implements OnInit, OnDestroy {
  rows: any[] = [];
  total = 0;
  offset = 0;
  limit = 10;
  status = '';
  loading = false;
  pending = false;
  error = '';
  notice = '';
  retryRow: any;
  timelineRow: any;
  timelineRows: any[] = [];
  timelineTotal = 0;
  timelineOffset = 0;
  timelineLoading = false;
  timelineError = '';
  @ViewChild('timelineDialog') timelineDialog: TemplateRef<any>;
  private timelineRef: any;
  private timelineRequest: Subscription;
  @ViewChild('retryDialog') retryDialog: TemplateRef<any>;
  private dialogRef: any;
  private request: Subscription;
  private destroyed = new Subject<void>();
  constructor(
    private http: HttpClient,
    private auth: AuthenticationService,
    private dialog: MatDialog,
  ) {}
  can(action: string): boolean {
    const permissions = this.auth.getCredentials()?.permissions || [];
    return (
      permissions.includes('ALL_FUNCTIONS') ||
      permissions.includes(action + '_EMAIL') ||
      (action === 'READ' && permissions.includes('ALL_FUNCTIONS_READ'))
    );
  }
  ngOnInit() {
    this.load();
  }
  load(reset: boolean = false) {
    if (this.pending) {
      return;
    }
    this.request?.unsubscribe();
    if (reset) {
      this.offset = 0;
    }
    this.rows = [];
    this.total = 0;
    this.error = '';
    this.loading = false;
    if (!this.can('READ')) {
      this.error = 'You do not have permission to view email delivery history.';
      return;
    }
    let params = new HttpParams().set('offset', this.offset).set('limit', this.limit);
    if (this.status) {
      params = params.set('status', this.status);
    }
    this.loading = true;
    this.request = this.http
      .get<any>('/email/deliveryHistory', {
        params,
        context: new HttpContext().set(BANCRO_INLINE_ERRORS, true),
      })
      .pipe(timeout(30000), takeUntil(this.destroyed))
      .subscribe({
        next: (result) => {
          this.rows = result.pageItems || [];
          this.total = result.totalFilteredRecords || 0;
          this.loading = false;
        },
        error: () => {
          this.loading = false;
          this.error = 'Delivery history could not be loaded. Refresh to try again.';
        },
      });
  }
  page(direction: number) {
    const next = this.offset + direction * this.limit;
    if (this.loading || this.pending || next < 0 || next >= this.total) {
      return;
    }
    this.offset = next;
    this.load();
  }
  requestRetry(row: any) {
    if (this.can('UPDATE') && !this.pending && row.status?.id === 400) {
      this.retryRow = row;
      this.dialogRef = this.dialog.open(this.retryDialog, {
        width: '540px',
        maxWidth: 'calc(100vw - 32px)',
        disableClose: true,
        panelClass: 'bancro-form-dialog',
        ariaLabelledBy: 'retry-title',
      });
    }
  }
  closeRetry() {
    if (!this.pending) {
      this.dialogRef?.close();
      this.retryRow = null;
    }
  }
  retry() {
    if (!this.retryRow || !this.can('UPDATE') || this.pending || this.retryRow.status?.id !== 400) {
      return;
    }
    this.pending = true;
    this.error = '';
    this.http
      .put<any>(
        '/email/' + this.retryRow.id,
        { retry: true },
        {
          context: new HttpContext().set(BANCRO_INLINE_ERRORS, true),
        },
      )
      .pipe(timeout(30000), takeUntil(this.destroyed))
      .subscribe({
        next: (result) => {
          this.pending = false;
          this.closeRetry();
          this.notice = result?.resourceId
            ? 'Message queued again. The email worker will attempt delivery.'
            : 'Retry submitted for approval. Refresh to check the saved status.';
          this.load(true);
        },
        error: () => {
          this.pending = false;
          this.closeRetry();
          this.error =
            'Retry was not confirmed. Refresh before retrying; the message must be failed, have a valid recipient and an enabled rule.';
        },
      });
  }
  label(row: any): string {
    return (
      ({ 100: 'Queued', 200: 'Sent to SMTP', 300: 'Delivered', 400: 'Failed' } as any)[row.status?.id] || 'Unknown'
    );
  }
  openTimeline(row: any) {
    if (!this.can('READ') || this.pending || this.timelineRef) {
      return;
    }
    this.timelineRow = row;
    this.timelineOffset = 0;
    this.timelineRef = this.dialog.open(this.timelineDialog, {
      width: '720px',
      maxWidth: 'calc(100vw - 32px)',
      disableClose: true,
      panelClass: 'bancro-form-dialog',
      ariaLabelledBy: 'timeline-title',
    });
    this.loadTimeline();
  }
  loadTimeline() {
    if (!this.timelineRow || !this.can('READ')) {
      return;
    }
    this.timelineRequest?.unsubscribe();
    this.timelineRows = [];
    this.timelineTotal = 0;
    this.timelineError = '';
    this.timelineLoading = true;
    this.timelineRequest = this.http
      .get<any>('/email/' + this.timelineRow.id + '/deliveryTimeline', {
        params: new HttpParams().set('offset', this.timelineOffset).set('limit', 10),
        context: new HttpContext().set(BANCRO_INLINE_ERRORS, true),
      })
      .pipe(timeout(15000), takeUntil(this.destroyed))
      .subscribe({
        next: (result) => {
          this.timelineRows = result.pageItems || [];
          this.timelineTotal = result.totalFilteredRecords || 0;
          this.timelineLoading = false;
        },
        error: () => {
          this.timelineLoading = false;
          this.timelineError = 'Delivery events could not be loaded. Refresh to try again.';
        },
      });
  }
  timelinePage(direction: number) {
    const next = this.timelineOffset + direction * 10;
    if (this.timelineLoading || next < 0 || next >= this.timelineTotal) {
      return;
    }
    this.timelineOffset = next;
    this.loadTimeline();
  }
  closeTimeline() {
    this.timelineRequest?.unsubscribe();
    this.timelineRef?.close();
    this.timelineRef = null;
    this.timelineRow = null;
    this.timelineRows = [];
    this.timelineLoading = false;
  }
  eventLabel(event: string): string {
    return (
      (
        {
          STARTED: 'Attempt started',
          SMTP_ACCEPTED: 'Accepted by SMTP',
          FAILED: 'Attempt failed',
          RETRY_QUEUED: 'Retry queued',
        } as any
      )[event] || event
    );
  }
  ngOnDestroy() {
    this.closeTimeline();
    this.request?.unsubscribe();
    this.dialogRef?.close();
    this.destroyed.next();
    this.destroyed.complete();
  }
}
