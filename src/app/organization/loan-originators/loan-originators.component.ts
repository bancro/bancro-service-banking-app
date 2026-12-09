import { Component, OnDestroy, OnInit, TemplateRef } from '@angular/core';
import { MatDialog, MatDialogRef } from '@angular/material/dialog';
import { ActivatedRoute } from '@angular/router';
import { forkJoin, Observable, Subject } from 'rxjs';
import { finalize, takeUntil, timeout } from 'rxjs/operators';
import { AuthenticationService } from 'app/core/authentication/authentication.service';
import { LoanOriginatorsService } from './loan-originators.service';

@Component({
  selector: 'mifosx-loan-originators',
  templateUrl: './loan-originators.component.html',
  styleUrls: ['./loan-originators.component.scss'],
})
export class LoanOriginatorsComponent implements OnInit, OnDestroy {
  rows: any[] = [];
  page = 0;
  size = 10;
  total = 0;
  search = '';
  status = '';
  loading = false;
  loanLoading = false;
  saving = false;
  error = '';
  notice = '';
  dialogError = '';
  selected: any;
  draft: any = {};
  template: any = {};
  loanId = '';
  loan: any;
  linked: any[] = [];
  private modal?: MatDialogRef<any>;
  private destroyed = new Subject<void>();
  constructor(
    private service: LoanOriginatorsService,
    private auth: AuthenticationService,
    private dialog: MatDialog,
    private route: ActivatedRoute,
  ) {}
  can(action: string): boolean {
    const permissions = this.auth.getCredentials()?.permissions || [];
    return permissions.includes('ALL_FUNCTIONS') || permissions.includes(`${action}_LOAN_ORIGINATOR`);
  }
  get canReadLoan(): boolean {
    const permissions = this.auth.getCredentials()?.permissions || [];
    return permissions.includes('ALL_FUNCTIONS') || permissions.includes('READ_LOAN');
  }
  get pages(): number {
    return Math.max(1, Math.ceil(this.total / this.size));
  }
  get valid(): boolean {
    return (
      !!this.draft.name?.trim() &&
      this.draft.name.trim().length <= 255 &&
      !!this.draft.externalId?.trim() &&
      this.draft.externalId.trim().length <= 100 &&
      ['ACTIVE', 'PENDING', 'INACTIVE'].includes(this.draft.status)
    );
  }
  get editableLoan(): boolean {
    return this.loan?.status?.id === 100;
  }
  ngOnInit(): void {
    this.loanId = this.route.snapshot.queryParamMap.get('loanId') || '';
    this.load();
    if (this.loanId && this.canReadLoan) {
      this.lookup();
    }
  }
  load(page: number = 0): void {
    if (!this.can('READ') || this.loading || this.saving || page < 0 || page >= this.pages) {
      return;
    }
    this.loading = true;
    this.error = '';
    this.service
      .list(page, this.size, this.search, this.status)
      .pipe(
        timeout(30000),
        takeUntil(this.destroyed),
        finalize(() => (this.loading = false)),
      )
      .subscribe({
        next: (result) => {
          if (!Array.isArray(result?.pageItems) || !Number.isSafeInteger(result?.totalFilteredRecords)) {
            this.rows = [];
            this.total = 0;
            this.error = 'Originator results could not be read.';
            return;
          }
          this.rows = result.pageItems;
          this.total = result.totalFilteredRecords;
          this.page = page;
        },
        error: () => {
          this.rows = [];
          this.total = 0;
          this.error = 'Unable to load originators. Check your access and try again.';
        },
      });
  }
  open(form: TemplateRef<any>, row?: any): void {
    if (!this.can(row ? 'UPDATE' : 'CREATE') || this.loading || this.saving) {
      return;
    }
    this.selected = row;
    this.dialogError = '';
    this.loading = true;
    this.service
      .template()
      .pipe(
        timeout(30000),
        takeUntil(this.destroyed),
        finalize(() => (this.loading = false)),
      )
      .subscribe({
        next: (template) => {
          this.template = template;
          this.draft = {
            name: row?.name || '',
            externalId: row?.externalId || template.externalId,
            status: row?.status || 'ACTIVE',
            originatorTypeId: row?.originatorType?.id || null,
            channelTypeId: row?.channelType?.id || null,
          };
          this.modal = this.dialog.open(form, { width: '640px', maxWidth: '94vw', disableClose: true });
        },
        error: () => (this.error = 'Unable to load originator options. Try again.'),
      });
  }
  close(): void {
    if (!this.saving) {
      this.modal?.close();
    }
  }
  save(): void {
    if (!this.valid || this.saving || !this.can(this.selected ? 'UPDATE' : 'CREATE')) {
      return;
    }
    const data = { ...this.draft, name: this.draft.name.trim(), externalId: this.draft.externalId.trim() };
    if (this.selected) {
      delete data.externalId;
    }
    this.execute(this.service.save(this.selected?.id || null, data), true);
  }
  confirmRemove(form: TemplateRef<any>, row: any): void {
    if (!this.can('DELETE') || this.saving) {
      return;
    }
    this.selected = row;
    this.dialogError = '';
    this.modal = this.dialog.open(form, { width: '480px', maxWidth: '94vw', disableClose: true });
  }
  remove(): void {
    if (!this.selected || !this.can('DELETE') || this.saving) {
      return;
    }
    this.execute(this.service.remove(this.selected.id), true);
  }
  clearLoan(): void {
    this.loan = null;
    this.linked = [];
  }
  lookup(): void {
    if (
      !this.canReadLoan ||
      !/^[1-9]\d*$/.test(this.loanId) ||
      !Number.isSafeInteger(Number(this.loanId)) ||
      this.loanLoading ||
      this.saving
    ) {
      return;
    }
    const id = Number(this.loanId);
    this.clearLoan();
    this.loanLoading = true;
    this.error = '';
    forkJoin([this.service.loan(id), this.service.links(id)])
      .pipe(
        timeout(30000),
        takeUntil(this.destroyed),
        finalize(() => (this.loanLoading = false)),
      )
      .subscribe({
        next: ([loan, links]) => {
          if (Number(this.loanId) !== id) {
            return;
          }
          this.loan = loan;
          this.linked = links.originators || [];
        },
        error: () => (this.error = 'Loan not found or you do not have access to it.'),
      });
  }
  isLinked(id: number): boolean {
    return this.linked.some((row) => row.id === id);
  }
  changeLink(row: any): void {
    const attach = !this.isLinked(row.id);
    if (
      !this.editableLoan ||
      this.saving ||
      this.loading ||
      this.loanLoading ||
      !this.can(attach ? 'ATTACH' : 'DETACH') ||
      (attach && row.status !== 'ACTIVE')
    ) {
      return;
    }
    this.execute(this.service.link(this.loan.id, row.id, attach), false);
  }
  private execute(request: Observable<any>, close: boolean): void {
    this.saving = true;
    this.dialogError = '';
    this.error = '';
    this.notice = '';
    request
      .pipe(
        timeout(30000),
        takeUntil(this.destroyed),
        finalize(() => (this.saving = false)),
      )
      .subscribe({
        next: (result) => {
          this.saving = false;
          if (close) {
            this.close();
          }
          this.notice = result?.resourceId
            ? 'Changes saved.'
            : 'Request submitted for approval. The current record remains unchanged until approved.';
          if (close) {
            this.load();
          } else {
            this.lookup();
          }
        },
        error: (error) => {
          const message =
            error?.name === 'TimeoutError'
              ? 'The response timed out. Refresh and check the current record before retrying.'
              : error?.error?.errors?.[0]?.defaultUserMessage ||
                error?.error?.defaultUserMessage ||
                'The change could not be saved. Check permissions and the current record, then try again.';
          if (close) {
            this.dialogError = message;
          } else {
            this.error = message;
          }
        },
      });
  }
  ngOnDestroy(): void {
    this.destroyed.next();
    this.destroyed.complete();
    this.modal?.close();
  }
}
