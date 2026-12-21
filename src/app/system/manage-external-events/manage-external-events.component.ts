import { Component, OnInit, OnDestroy, TemplateRef, ChangeDetectionStrategy } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { MatDialog, MatDialogRef } from '@angular/material/dialog';
import { Subject, Subscription } from 'rxjs';
import { finalize, takeUntil, timeout } from 'rxjs/operators';
import { AuthenticationService } from 'app/core/authentication/authentication.service';
import { SystemService } from '../system.service';

interface EventSetting {
  type: string;
  enabled: boolean;
  saved: boolean;
}
@Component({
  selector: 'mifosx-manage-external-events',
  templateUrl: './manage-external-events.component.html',
  styleUrls: ['./manage-external-events.component.scss'],
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: false,
})
export class ManageExternalEventsComponent implements OnInit, OnDestroy {
  rows: EventSetting[] = [];
  query = '';
  status = 'all';
  page = 0;
  pageSize = 10;
  loading = false;
  pending = false;
  confirming = false;
  uncertain = false;
  error = '';
  notice = '';
  reviewRows: EventSetting[] = [];
  private destroyed = new Subject<void>();
  private request: Subscription;
  private dialogRef: MatDialogRef<any>;
  constructor(
    private route: ActivatedRoute,
    private systemService: SystemService,
    private auth: AuthenticationService,
    private dialog: MatDialog,
  ) {}
  ngOnInit(): void {
    this.route.data.pipe(takeUntil(this.destroyed)).subscribe((data) => {
      this.request?.unsubscribe();
      this.dialogRef?.close(false);
      this.loading = this.pending = this.confirming = this.uncertain = false;
      this.error = this.notice = '';
      this.load(data.events);
    });
  }
  get canUpdate(): boolean {
    const p = this.auth.getCredentials()?.permissions || [];
    return p.includes('ALL_FUNCTIONS') || p.includes('UPDATE_EXTERNAL_EVENT_CONFIGURATION');
  }
  get busy(): boolean {
    return this.loading || this.pending || this.confirming;
  }
  get locked(): boolean {
    return this.busy || this.uncertain || !!this.notice;
  }
  get changes(): EventSetting[] {
    return this.rows.filter((row) => row.enabled !== row.saved);
  }
  get enabledCount(): number {
    return this.rows.filter((row) => row.saved).length;
  }
  get filtered(): EventSetting[] {
    const text = this.query.trim().toLowerCase();
    return this.rows.filter(
      (row) =>
        row.type.toLowerCase().includes(text) &&
        (this.status === 'all' ||
          (this.status === 'changed'
            ? row.enabled !== row.saved
            : this.status === 'enabled'
            ? row.enabled
            : !row.enabled)),
    );
  }
  get pageCount(): number {
    return Math.max(1, Math.ceil(this.filtered.length / this.pageSize));
  }
  get visibleRows(): EventSetting[] {
    const current = Math.min(this.page, this.pageCount - 1);
    return this.filtered.slice(current * this.pageSize, (current + 1) * this.pageSize);
  }
  private load(value: any): boolean {
    const source = value?.externalEventConfiguration;
    if (
      !Array.isArray(source) ||
      source.some(
        (row) => !row || typeof row.type !== 'string' || !row.type.trim() || typeof row.enabled !== 'boolean',
      ) ||
      new Set(source.map((row) => row.type)).size !== source.length
    ) {
      this.rows = [];
      this.error = 'Event settings could not be read. Refresh to try again.';
      return false;
    }
    this.rows = source
      .map((row) => ({ type: row.type, enabled: row.enabled, saved: row.enabled }))
      .sort((a, b) => a.type.localeCompare(b.type));
    this.page = 0;
    return true;
  }
  toggle(row: EventSetting, enabled: boolean): void {
    if (this.locked || !this.canUpdate || !this.rows.includes(row) || typeof enabled !== 'boolean') {
      return;
    }
    row.enabled = enabled;
    this.error = '';
    this.page = Math.min(this.page, this.pageCount - 1);
  }
  filter(): void {
    this.page = 0;
  }
  resetFilters(): void {
    this.query = '';
    this.status = 'all';
    this.page = 0;
  }
  size(value: any): void {
    if ([10, 25, 50, 100].includes(Number(value))) {
      this.pageSize = Number(value);
      this.page = 0;
    }
  }
  move(delta: number): void {
    const next = this.page + delta;
    if (Number.isInteger(next) && next >= 0 && next < this.pageCount) {
      this.page = next;
    }
  }
  discard(): void {
    if (this.locked) {
      return;
    }
    this.rows.forEach((row) => (row.enabled = row.saved));
    this.error = '';
    this.page = 0;
  }
  refresh(): void {
    if (this.busy || (this.changes.length && !this.uncertain && !this.notice)) {
      return;
    }
    this.loading = true;
    this.error = '';
    this.request = this.systemService
      .getExternalEventConfiguration()
      .pipe(
        timeout(30000),
        takeUntil(this.destroyed),
        finalize(() => (this.loading = false)),
      )
      .subscribe({
        next: (value) => {
          if (this.load(value)) {
            this.uncertain = false;
            this.notice = '';
          }
        },
        error: () => (this.error = 'Could not refresh event settings. Your draft is retained.'),
      });
  }
  review(template: TemplateRef<any>): void {
    if (this.locked || !this.canUpdate || !this.changes.length) {
      return;
    }
    this.reviewRows = this.changes.map((row) => ({ ...row }));
    const signature = JSON.stringify(this.reviewRows);
    this.confirming = true;
    this.dialogRef = this.dialog.open(template, {
      width: '680px',
      maxWidth: 'calc(100vw - 32px)',
      maxHeight: '90vh',
      ariaLabel: 'Review event changes',
      autoFocus: 'first-tabbable',
    });
    this.dialogRef
      .afterClosed()
      .pipe(takeUntil(this.destroyed))
      .subscribe((confirmed) => {
        this.confirming = false;
        if (confirmed !== true || this.locked || !this.canUpdate || signature !== JSON.stringify(this.changes)) {
          return;
        }
        const externalEventConfigurations: { [key: string]: boolean } = Object.create(null);
        this.reviewRows.forEach((row) => (externalEventConfigurations[row.type] = row.enabled));
        this.pending = true;
        this.error = '';
        this.request = this.systemService
          .putExternalEventConfiguration({ externalEventConfigurations })
          .pipe(
            timeout(30000),
            takeUntil(this.destroyed),
            finalize(() => (this.pending = false)),
          )
          .subscribe({
            next: (result) => {
              const applied = result?.changes?.externalEventConfigurations;
              if (applied && this.reviewRows.every((row) => applied[row.type] === row.enabled)) {
                this.reviewRows.forEach((change) => {
                  const row = this.rows.find((item) => item.type === change.type);
                  row.saved = change.enabled;
                });
                this.notice = 'Changes saved. Refresh to load the latest event settings.';
              } else {
                this.notice = 'Request submitted. Refresh to check the saved settings; approval may still be pending.';
              }
            },
            error: (error) => {
              this.uncertain = ![400, 401, 403, 404, 409, 422].includes(error?.status);
              this.error = this.uncertain
                ? 'The save result is unconfirmed. Refresh before making another change.'
                : 'Changes were rejected. Check your access and event settings. Your draft is retained.';
            },
          });
      });
  }
  closeReview(value: boolean): void {
    this.dialogRef?.close(value);
  }
  ngOnDestroy(): void {
    this.destroyed.next();
    this.destroyed.complete();
    this.request?.unsubscribe();
    this.dialogRef?.close(false);
  }
}
