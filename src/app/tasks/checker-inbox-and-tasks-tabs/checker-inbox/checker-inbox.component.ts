import { Component, OnDestroy, TemplateRef, ChangeDetectionStrategy } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { MatDialog, MatDialogRef } from '@angular/material/dialog';
import { from, of, Subject, throwError } from 'rxjs';
import { concatMap, takeUntil, tap } from 'rxjs/operators';
import { AuthenticationService } from 'app/core/authentication/authentication.service';
import { TasksService } from '../../tasks.service';

type Decision = 'approve' | 'reject' | 'delete';
@Component({
  selector: 'mifosx-checker-inbox',
  templateUrl: './checker-inbox.component.html',
  styleUrls: ['./checker-inbox.component.scss'],
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: false,
})
export class CheckerInboxComponent implements OnDestroy {
  journalApprovals = false;
  rows: any[] = [];
  makerCheckerTemplate: any = { actionNames: [], entityNames: [] };
  filter = '';
  filters = { makerDateTimeFrom: '', makerDateTimeTo: '', actionName: '', entityName: '', resourceId: '' };
  selected = new Set<number>();
  pageIndex = 0;
  pageSize = 10;
  loading = false;
  pending = false;
  confirming = false;
  uncertain = false;
  error = '';
  notice = '';
  action: Decision = 'approve';
  reviewRows: any[] = [];
  private destroyed = new Subject<void>();
  private dialogRef?: MatDialogRef<any>;
  constructor(
    route: ActivatedRoute,
    private dialog: MatDialog,
    private tasks: TasksService,
    private authentication: AuthenticationService,
  ) {
    route.data.pipe(takeUntil(this.destroyed)).subscribe((data) => {
      this.journalApprovals = data.journalApprovals === true;
      if (this.journalApprovals) {
        this.filters.actionName = 'CREATE';
        this.filters.entityName = 'JOURNALENTRY';
      }
      this.rows = Array.isArray(data.makerCheckerResource) ? data.makerCheckerResource : [];
      this.makerCheckerTemplate = data.makerCheckerTemplate || { actionNames: [], entityNames: [] };
    });
  }
  get locked(): boolean {
    return this.loading || this.pending || this.confirming;
  }
  get filteredRows(): any[] {
    const term = this.filter.trim().toLowerCase();
    return this.rows
      .filter((row) => this.matchesWorkspace(row))
      .filter((row) =>
        [row.id, row.maker, row.actionName, row.entityName, row.resourceId].some((value) =>
          String(value || '')
            .toLowerCase()
            .includes(term),
        ),
      );
  }
  private matchesWorkspace(row: any): boolean {
    return (
      !this.journalApprovals ||
      (row.entityName === 'JOURNALENTRY' && row.actionName === 'CREATE' && this.isPending(row))
    );
  }
  private isPending(row: any): boolean {
    return ['pending', 'awaitingapproval'].includes(
      String(row.processingResult || '')
        .toLowerCase()
        .replace(/[^a-z]/g, ''),
    );
  }
  get pageRows(): any[] {
    return this.filteredRows.slice(this.pageIndex * this.pageSize, (this.pageIndex + 1) * this.pageSize);
  }
  canCheck(row: any): boolean {
    const permissions = this.authentication.getCredentials()?.permissions || [];
    return (
      this.matchesWorkspace(row) &&
      Number.isSafeInteger(row?.id) &&
      row.id > 0 &&
      this.isPending(row) &&
      ['ALL_FUNCTIONS', 'CHECKER_SUPER_USER', `${row.actionName}_${row.entityName}_CHECKER`].some((value) =>
        permissions.includes(value),
      )
    );
  }
  get allSelected(): boolean {
    const rows = this.pageRows.filter((row) => this.canCheck(row));
    return rows.length > 0 && rows.every((row) => this.selected.has(row.id));
  }
  toggle(row: any): void {
    if (this.locked || this.uncertain || !this.canCheck(row)) {
      return;
    }
    this.selected.has(row.id) ? this.selected.delete(row.id) : this.selected.add(row.id);
  }
  togglePage(): void {
    if (this.locked || this.uncertain) {
      return;
    }
    const remove = this.allSelected;
    this.pageRows
      .filter((row) => this.canCheck(row))
      .forEach((row) => (remove ? this.selected.delete(row.id) : this.selected.add(row.id)));
  }
  applyFilter(): void {
    this.pageIndex = 0;
    this.selected.clear();
  }
  changePage(event: any): void {
    if (!this.locked) {
      this.pageIndex = event.pageIndex;
      this.pageSize = event.pageSize;
    }
  }
  search(): void {
    if (this.locked) {
      return;
    }
    const values = { ...this.filters };
    if (this.journalApprovals) {
      values.actionName = 'CREATE';
      values.entityName = 'JOURNALENTRY';
    }
    const validDate = (value: string) =>
      !value ||
      (/^\d{4}-\d{2}-\d{2}$/.test(value) &&
        Number.isFinite(new Date(value + 'T00:00:00Z').getTime()) &&
        new Date(value + 'T00:00:00Z').toISOString().slice(0, 10) === value);
    if (
      !validDate(values.makerDateTimeFrom) ||
      !validDate(values.makerDateTimeTo) ||
      (values.makerDateTimeFrom && values.makerDateTimeTo && values.makerDateTimeFrom > values.makerDateTimeTo) ||
      (values.resourceId &&
        (!/^\d+$/.test(values.resourceId) ||
          !Number.isSafeInteger(Number(values.resourceId)) ||
          Number(values.resourceId) <= 0)) ||
      (values.actionName && !this.makerCheckerTemplate.actionNames?.includes(values.actionName)) ||
      (values.entityName && !this.makerCheckerTemplate.entityNames?.includes(values.entityName))
    ) {
      this.error = 'Check the date range, record ID and available filter options.';
      return;
    }
    const query: any = { ...values };
    if (values.makerDateTimeFrom) {
      query.makerDateTimeFrom = values.makerDateTimeFrom;
    }
    if (values.makerDateTimeTo) {
      query.makerDateTimeTo = values.makerDateTimeTo;
    }
    this.loading = true;
    this.error = '';
    this.tasks
      .getMakerCheckerData(query)
      .pipe(takeUntil(this.destroyed))
      .subscribe({
        next: (result) => {
          this.loading = false;
          if (!Array.isArray(result)) {
            this.error = 'The approval list could not be read. Refresh to try again.';
            return;
          }
          this.rows = result;
          this.selected.clear();
          this.pageIndex = 0;
          this.uncertain = false;
        },
        error: () => {
          this.loading = false;
          this.error = 'The approval list could not be loaded. Your filters have been kept.';
        },
      });
  }
  reset(): void {
    if (this.locked) {
      return;
    }
    this.filters = { makerDateTimeFrom: '', makerDateTimeTo: '', actionName: '', entityName: '', resourceId: '' };
    if (this.journalApprovals) {
      this.filters.actionName = 'CREATE';
      this.filters.entityName = 'JOURNALENTRY';
    }
    this.filter = '';
    this.search();
  }
  review(action: Decision, template: TemplateRef<any>): void {
    if (this.locked || this.uncertain || !this.selected.size) {
      return;
    }
    const rows = this.rows.filter((row) => this.selected.has(row.id));
    if (rows.length !== this.selected.size || rows.some((row) => !this.canCheck(row))) {
      this.error = 'Refresh and select requests you can review.';
      return;
    }
    this.reviewRows = rows.map((row) => ({ ...row }));
    this.action = action;
    this.confirming = true;
    this.dialogRef = this.dialog.open(template, {
      width: '640px',
      maxWidth: 'calc(100vw - 32px)',
      maxHeight: '90vh',
      ariaLabel: 'Confirm selected approval requests',
    });
    this.dialogRef
      .afterClosed()
      .pipe(takeUntil(this.destroyed))
      .subscribe((confirmed) => {
        this.confirming = false;
        if (confirmed !== true || this.locked || this.reviewRows.some((row) => !this.canCheck(row))) {
          return;
        }
        this.pending = true;
        this.error = '';
        this.notice = '';
        let completed = 0;
        from(this.reviewRows)
          .pipe(
            concatMap((row) => {
              if (!this.canCheck(row)) {
                return throwError(() => new Error('Permission changed'));
              }
              const request =
                action === 'delete'
                  ? this.tasks.deleteMakerChecker(row.id)
                  : this.tasks.executeMakerCheckerAction(row.id, action);
              return request.pipe(
                concatMap((result) => {
                  if (action === 'delete') {
                    return Number(result?.commandId) === row.id
                      ? of(row)
                      : throwError(() => new Error('Unconfirmed deletion'));
                  }
                  return this.tasks.getCheckerInboxDetail(row.id).pipe(
                    tap((audit) => {
                      if (
                        audit?.id !== row.id ||
                        String(audit.processingResult).toLowerCase() !==
                          (action === 'approve' ? 'processed' : 'rejected')
                      ) {
                        throw new Error('Unconfirmed decision');
                      }
                    }),
                  );
                }),
                tap(() => {
                  completed++;
                  this.rows = this.rows.filter((value) => value.id !== row.id);
                  this.selected.delete(row.id);
                }),
              );
            }),
            takeUntil(this.destroyed),
          )
          .subscribe({
            complete: () => {
              this.pending = false;
              this.pageIndex = 0;
              this.notice = `${completed} request(s) ${
                action === 'approve' ? 'approved' : action === 'reject' ? 'rejected' : 'deleted'
              }.`;
            },
            error: () => {
              this.pending = false;
              this.uncertain = true;
              this.pageIndex = 0;
              this.error = `${completed} request(s) confirmed. Processing stopped because the next decision could not be confirmed. Refresh before retrying remaining requests.`;
            },
          });
      });
  }
  ngOnDestroy(): void {
    this.destroyed.next();
    this.destroyed.complete();
    this.dialogRef?.close();
  }
}
