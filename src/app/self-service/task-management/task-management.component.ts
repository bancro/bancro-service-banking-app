import { Component, OnDestroy, OnInit, TemplateRef, ViewChild, ChangeDetectionStrategy } from '@angular/core';
import { HttpClient, HttpContext, HttpParams } from '@angular/common/http';
import { MatDialog, MatDialogRef } from '@angular/material/dialog';
import { Subject, Subscription } from 'rxjs';
import { takeUntil, timeout } from 'rxjs/operators';
import { AuthenticationService } from 'app/core/authentication/authentication.service';
import { BANCRO_INLINE_ERRORS } from 'app/core/http/inline-error-context';

@Component({
  selector: 'mifosx-task-management',
  templateUrl: './task-management.component.html',
  styleUrls: ['./task-management.component.scss'],
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: false,
})
export class TaskManagementComponent implements OnInit, OnDestroy {
  @ViewChild('reviewDialog') reviewDialog: TemplateRef<any>;
  rows: any[] = [];
  total = 0;
  page = 0;
  pageSize = 10;
  search = '';
  loading = false;
  pending = false;
  error = '';
  notice = '';
  selected: any;
  decisionError = '';
  private request: Subscription;
  private destroyed = new Subject<void>();
  private dialogRef: MatDialogRef<any>;
  private readonly endpoint = '/bancro/self-service/tasks';
  readonly labels: any = {
    username: 'Username',
    firstname: 'First name',
    lastname: 'Last name',
    email: 'Welcome / contact email',
    officeId: 'Office ID',
    isSelfServiceUser: 'Customer sign-in',
    sendPasswordToEmail: 'Send welcome email',
    passwordNeverExpires: 'Password never expires',
    passwordChangeRequested: 'Password change',
    roles: 'Requested role IDs',
    clients: 'Linked customer IDs',
  };

  constructor(
    private http: HttpClient,
    private auth: AuthenticationService,
    private dialog: MatDialog,
  ) {}

  get canRead(): boolean {
    const permissions = this.auth.getCredentials()?.permissions || [];
    return (
      permissions.includes('ALL_FUNCTIONS') ||
      permissions.includes('ALL_FUNCTIONS_READ') ||
      permissions.includes('READ_USER')
    );
  }
  get firstRow(): number {
    return this.total ? this.page * this.pageSize + 1 : 0;
  }
  get lastRow(): number {
    return Math.min((this.page + 1) * this.pageSize, this.total);
  }
  get changeKeys(): string[] {
    return Object.keys(this.selected?.changes || {}).filter((key) => !!this.labels[key]);
  }
  value(key: string): string {
    const value = this.selected?.changes?.[key];
    if (Array.isArray(value)) {
      return value.length ? value.join(', ') : 'None';
    }
    return value === 'true' ? 'Yes' : value === 'false' ? 'No' : String(value || '—');
  }
  actionLabel(action: string): string {
    return (
      (
        {
          CREATE: 'Create customer sign-in',
          UPDATE: 'Update customer access',
          DELETE: 'Remove customer sign-in',
        } as any
      )[action] || action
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
      this.page = 0;
    }
    this.rows = [];
    this.total = 0;
    this.error = '';
    this.loading = false;
    if (!this.canRead) {
      this.error = 'You do not have access to customer-user requests.';
      return;
    }
    this.loading = true;
    const params = new HttpParams()
      .set('offset', String(this.page * this.pageSize))
      .set('limit', String(this.pageSize))
      .set('search', this.search.trim());
    this.request = this.http
      .get<any>(this.endpoint, { params, context: new HttpContext().set(BANCRO_INLINE_ERRORS, true) })
      .pipe(timeout(30000), takeUntil(this.destroyed))
      .subscribe({
        next: (result) => {
          this.rows = result.pageItems || [];
          this.total = result.totalFilteredRecords || 0;
          this.loading = false;
          if (!this.rows.length && this.page > 0 && this.page * this.pageSize >= this.total) {
            this.page = Math.max(0, Math.ceil(this.total / this.pageSize) - 1);
            this.load();
          }
        },
        error: () => {
          this.loading = false;
          this.error = 'Customer-access tasks could not be loaded. Refresh to try again.';
        },
      });
  }
  move(delta: number) {
    if (this.loading || this.pending || this.page + delta < 0 || (this.page + delta) * this.pageSize >= this.total) {
      return;
    }
    this.page += delta;
    this.load();
  }
  review(row: any) {
    if (this.pending || !this.canRead) {
      return;
    }
    this.selected = row;
    this.decisionError = '';
    this.dialogRef = this.dialog.open(this.reviewDialog, {
      width: '660px',
      maxWidth: 'calc(100vw - 32px)',
      maxHeight: 'calc(100vh - 32px)',
      panelClass: 'bancro-form-dialog',
      disableClose: true,
    });
  }
  close() {
    if (!this.pending) {
      this.dialogRef?.close();
      this.selected = null;
      this.decisionError = '';
    }
  }
  decide(command: 'approve' | 'reject') {
    if (!this.selected?.canDecide || this.pending || !this.canRead || this.decisionError) {
      return;
    }
    this.pending = true;
    this.decisionError = '';
    this.http
      .post(
        this.endpoint + '/' + this.selected.id,
        {},
        {
          params: new HttpParams().set('command', command),
          context: new HttpContext().set(BANCRO_INLINE_ERRORS, true),
        },
      )
      .pipe(timeout(60000), takeUntil(this.destroyed))
      .subscribe({
        next: () => {
          this.pending = false;
          this.close();
          this.notice =
            command === 'approve' ? 'Customer-access request approved.' : 'Customer-access request rejected.';
          this.load();
        },
        error: () => {
          this.pending = false;
          this.decisionError =
            'The decision could not be confirmed. Close and refresh before retrying; the request may have changed.';
        },
      });
  }
  ngOnDestroy() {
    this.request?.unsubscribe();
    this.destroyed.next();
    this.destroyed.complete();
    this.dialogRef?.close();
  }
}
