import { Component, OnDestroy, OnInit, TemplateRef, ChangeDetectionStrategy } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { MatDialog } from '@angular/material/dialog';
import { Subject } from 'rxjs';
import { finalize, takeUntil, timeout } from 'rxjs/operators';
import { AuthenticationService } from 'app/core/authentication/authentication.service';
import { SettingsService } from 'app/settings/settings.service';
import { OrganizationService } from '../organization.service';

interface AssignmentLoan {
  id: number;
  accountNo: string;
  productName: string;
  holder: string;
  kind: string;
}
@Component({
  selector: 'mifosx-bulk-loan-reassignmnet',
  templateUrl: './bulk-loan-reassignmnet.component.html',
  styleUrls: ['./bulk-loan-reassignmnet.component.scss'],
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: false,
})
export class BulkLoanReassignmnetComponent implements OnInit, OnDestroy {
  offices: any[] = [];
  officers: any[] = [];
  rows: AssignmentLoan[] = [];
  selected = new Set<number>();
  officeId: number | null = null;
  fromOfficerId: number | null = null;
  toOfficerId: number | null = null;
  assignmentDate = '';
  maxDate = '';
  query = '';
  page = 0;
  pageSize = 10;
  loading = false;
  pending = false;
  confirming = false;
  uncertain = false;
  loadedLoans = false;
  error = '';
  notice = '';
  reviewData: any;
  private version = 0;
  private destroyed = new Subject<void>();
  constructor(
    private route: ActivatedRoute,
    private service: OrganizationService,
    private settings: SettingsService,
    private auth: AuthenticationService,
    private dialog: MatDialog,
  ) {}
  get canRead(): boolean {
    return this.hasPermission('READ_LOAN');
  }
  get canWrite(): boolean {
    return this.hasPermission('BULKREASSIGN_LOAN');
  }
  private hasPermission(permission: string): boolean {
    const p = this.auth.getCredentials()?.permissions || [];
    return p.includes('ALL_FUNCTIONS') || p.includes(permission);
  }
  get locked(): boolean {
    return this.pending || this.confirming || this.uncertain || !!this.notice;
  }
  ngOnInit(): void {
    const d = this.settings.businessDate;
    if (d instanceof Date && !Number.isNaN(d.getTime())) {
      this.maxDate = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(
        2,
        '0',
      )}`;
      this.assignmentDate = this.maxDate;
    }
    this.route.data.pipe(takeUntil(this.destroyed)).subscribe((data) => {
      this.offices = Array.isArray(data.offices) ? data.offices : [];
      if (!this.offices.length) {
        this.error = 'No accessible offices were returned.';
      }
    });
  }
  officeChanged(): void {
    if (this.locked || !this.canRead) {
      return;
    }
    const request = ++this.version;
    this.loading = false;
    this.officers = [];
    this.fromOfficerId = null;
    this.toOfficerId = null;
    this.clearLoans();
    this.error = '';
    if (!this.offices.some((x) => x.id === this.officeId)) {
      return;
    }
    this.loading = true;
    this.service
      .getOfficeTemplate(String(this.officeId))
      .pipe(
        timeout(30000),
        takeUntil(this.destroyed),
        finalize(() => {
          if (request === this.version) {
            this.loading = false;
          }
        }),
      )
      .subscribe({
        next: (data) => {
          if (request !== this.version || !this.canRead) {
            return;
          }
          if (!Array.isArray(data?.loanOfficerOptions)) {
            this.error = 'Loan officers could not be read. Select the office again.';
            return;
          }
          this.officers = data.loanOfficerOptions.filter((x: any) => Number.isSafeInteger(x.id) && x.id > 0);
        },
        error: () => {
          if (request === this.version) {
            this.error = 'Loan officers could not be loaded. Select the office again.';
          }
        },
      });
  }
  officerChanged(): void {
    if (this.locked || !this.canRead) {
      return;
    }
    const request = ++this.version;
    this.loading = false;
    this.toOfficerId = null;
    this.clearLoans();
    this.error = '';
    if (!this.offices.some((x) => x.id === this.officeId) || !this.officers.some((x) => x.id === this.fromOfficerId)) {
      return;
    }
    this.loading = true;
    this.service
      .getOfficerTemplate(String(this.fromOfficerId), String(this.officeId))
      .pipe(
        timeout(30000),
        takeUntil(this.destroyed),
        finalize(() => {
          if (request === this.version) {
            this.loading = false;
          }
        }),
      )
      .subscribe({
        next: (data) => {
          if (request !== this.version || !this.canRead) {
            return;
          }
          const summary = data?.accountSummaryCollection;
          if (
            !summary ||
            !Array.isArray(summary.clients) ||
            !Array.isArray(summary.groups) ||
            [...summary.clients, ...summary.groups].some(
              (holder) => !holder || (holder.loans != null && !Array.isArray(holder.loans)),
            )
          ) {
            this.error = 'Loan assignments could not be read. Select the officer again.';
            return;
          }
          const rows: AssignmentLoan[] = [];
          const seen = new Set<number>();
          for (const kind of ['clients', 'groups']) {
            for (const holder of summary[kind]) {
              for (const loan of holder.loans || []) {
                if (loan && Number.isSafeInteger(loan.id) && loan.id > 0 && !seen.has(loan.id)) {
                  seen.add(loan.id);
                  rows.push({
                    id: loan.id,
                    accountNo: loan.accountNo || String(loan.id),
                    productName: loan.productName || '—',
                    holder: holder.displayName || holder.name || '—',
                    kind: kind === 'clients' ? 'Client' : 'Group',
                  });
                }
              }
            }
          }
          this.rows = rows;
          this.loadedLoans = true;
        },
        error: () => {
          if (request === this.version) {
            this.error = 'Loan assignments could not be loaded. Select the officer again.';
          }
        },
      });
  }
  private clearLoans(): void {
    this.rows = [];
    this.selected.clear();
    this.loadedLoans = false;
    this.page = 0;
    this.query = '';
  }
  get destinations(): any[] {
    return this.officers.filter((x) => x.id !== this.fromOfficerId);
  }
  get filtered(): AssignmentLoan[] {
    const q = this.query.trim().toLowerCase();
    return this.rows.filter((x) => `${x.holder} ${x.accountNo} ${x.productName} ${x.kind}`.toLowerCase().includes(q));
  }
  get visibleRows(): AssignmentLoan[] {
    return this.filtered.slice(this.page * this.pageSize, (this.page + 1) * this.pageSize);
  }
  get totalPages(): number {
    return Math.max(1, Math.ceil(this.filtered.length / this.pageSize));
  }
  setPage(page: number): void {
    if (Number.isSafeInteger(page) && page >= 0 && page < this.totalPages) {
      this.page = page;
    }
  }
  toggle(row: AssignmentLoan, checked: boolean): void {
    if (this.locked || this.loading || !this.canWrite || !this.rows.includes(row)) {
      return;
    }
    if (checked) {
      this.selected.add(row.id);
    } else {
      this.selected.delete(row.id);
    }
  }
  selectVisible(checked: boolean): void {
    this.visibleRows.forEach((x) => this.toggle(x, checked));
  }
  get allVisibleSelected(): boolean {
    return this.visibleRows.length > 0 && this.visibleRows.every((x) => this.selected.has(x.id));
  }
  get valid(): boolean {
    const d = new Date(this.assignmentDate + 'T00:00:00Z');
    return (
      this.canRead &&
      this.canWrite &&
      this.loadedLoans &&
      !this.loading &&
      this.offices.some((x) => x.id === this.officeId) &&
      this.officers.some((x) => x.id === this.fromOfficerId) &&
      this.destinations.some((x) => x.id === this.toOfficerId) &&
      /^\d{4}-\d{2}-\d{2}$/.test(this.assignmentDate) &&
      !Number.isNaN(d.getTime()) &&
      d.toISOString().slice(0, 10) === this.assignmentDate &&
      !!this.maxDate &&
      this.assignmentDate <= this.maxDate &&
      this.selected.size > 0 &&
      [...this.selected].every((id) => this.rows.some((x) => x.id === id))
    );
  }
  officerName(id: number): string {
    return this.officers.find((x) => x.id === id)?.displayName || '—';
  }
  payload(): any {
    return {
      assignmentDate: this.assignmentDate,
      fromLoanOfficerId: this.fromOfficerId,
      toLoanOfficerId: this.toOfficerId,
      loans: [...this.selected].sort((a, b) => a - b),
      dateFormat: 'yyyy-MM-dd',
      locale: 'en',
    };
  }
  review(template: TemplateRef<any>): void {
    if (!this.valid || this.locked) {
      return;
    }
    const payload = this.payload();
    const fingerprint = JSON.stringify(payload);
    this.reviewData = {
      ...payload,
      fromName: this.officerName(this.fromOfficerId),
      toName: this.officerName(this.toOfficerId),
      accounts: this.rows.filter((x) => this.selected.has(x.id)),
    };
    this.confirming = true;
    this.dialog
      .open(template, { width: '720px', maxWidth: '94vw', ariaLabel: 'Review loan reassignment', autoFocus: true })
      .afterClosed()
      .pipe(takeUntil(this.destroyed))
      .subscribe((confirmed) => {
        this.confirming = false;
        if (confirmed !== true || !this.valid || this.locked || fingerprint !== JSON.stringify(this.payload())) {
          return;
        }
        this.pending = true;
        this.error = '';
        this.service
          .createLoanReassignment(payload)
          .pipe(
            timeout(30000),
            takeUntil(this.destroyed),
            finalize(() => (this.pending = false)),
          )
          .subscribe({
            next: () => {
              this.notice =
                'Reassignment request received. Check the account assignments and any required approval before submitting another request.';
            },
            error: (error) => {
              this.uncertain = error?.name === 'TimeoutError' || !error?.status || error.status >= 500;
              this.error = this.uncertain
                ? 'The result is uncertain. Check assignments and the approval queue before retrying.'
                : 'Reassignment was rejected. Review the selected loans, officers and assignment date.';
            },
          });
      });
  }
  ngOnDestroy(): void {
    this.destroyed.next();
    this.destroyed.complete();
  }
}
