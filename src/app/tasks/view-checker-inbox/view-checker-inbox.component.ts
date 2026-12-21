import { Component, OnDestroy, TemplateRef, ChangeDetectionStrategy } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { MatDialog, MatDialogRef } from '@angular/material/dialog';
import { Subject } from 'rxjs';
import { takeUntil } from 'rxjs/operators';
import { AuthenticationService } from 'app/core/authentication/authentication.service';
import { TasksService } from '../tasks.service';

type Decision = 'approve' | 'reject' | 'delete';
@Component({
  selector: 'mifosx-view-checker-inbox',
  templateUrl: './view-checker-inbox.component.html',
  styleUrls: ['./view-checker-inbox.component.scss'],
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: false,
})
export class ViewCheckerInboxComponent implements OnDestroy {
  checkerInboxDetail: any = {};
  fields: { label: string; value: string }[] = [];
  malformed = false;
  pending = false;
  confirming = false;
  uncertain = false;
  removed = false;
  error = '';
  notice = '';
  action: Decision = 'approve';
  private destroyed = new Subject<void>();
  private dialogRef?: MatDialogRef<any>;

  constructor(
    route: ActivatedRoute,
    private dialog: MatDialog,
    private tasks: TasksService,
    private authentication: AuthenticationService,
  ) {
    route.data.pipe(takeUntil(this.destroyed)).subscribe((data) => this.readRecord(data.checkerInboxDetail));
  }
  get awaitingApproval(): boolean {
    return ['pending', 'awaitingapproval'].includes(
      String(this.checkerInboxDetail.processingResult || '')
        .toLowerCase()
        .replace(/[^a-z]/g, ''),
    );
  }
  get hasPermission(): boolean {
    const permissions = this.authentication.getCredentials()?.permissions || [];
    const record = this.checkerInboxDetail;
    return ['ALL_FUNCTIONS', 'CHECKER_SUPER_USER', `${record.actionName}_${record.entityName}_CHECKER`].some(
      (permission) => permissions.includes(permission),
    );
  }
  get locked(): boolean {
    return this.pending || this.confirming || this.uncertain || this.removed;
  }
  canDecide(action: Decision): boolean {
    return (
      !this.locked &&
      this.awaitingApproval &&
      this.hasPermission &&
      Number.isSafeInteger(this.checkerInboxDetail.id) &&
      this.checkerInboxDetail.id > 0 &&
      (action !== 'approve' || !this.malformed)
    );
  }
  private readRecord(record: any): void {
    this.checkerInboxDetail = record || {};
    this.fields = [];
    this.malformed = false;
    try {
      const command = JSON.parse(record?.commandAsJson || '{}');
      if (!command || typeof command !== 'object' || Array.isArray(command)) {
        throw new Error('Invalid command');
      }
      this.fields = Object.keys(command).map((key) => ({
        label: key.replace(/([a-z])([A-Z])/g, '$1 $2').replace(/_/g, ' '),
        value: this.formatValue(key, command[key]),
      }));
    } catch (_) {
      this.malformed = true;
    }
  }
  private formatValue(key: string, value: any): string {
    if (/password|secret|token|authentication|recovery|credential/i.test(key)) {
      return 'Hidden for security';
    }
    if (value === null || value === undefined || value === '') {
      return '—';
    }
    if (typeof value === 'object') {
      return JSON.stringify(
        value,
        (childKey, childValue) =>
          /password|secret|token|authentication|recovery|credential/i.test(childKey)
            ? 'Hidden for security'
            : childValue,
        2,
      );
    }
    return String(value);
  }
  review(action: Decision, template: TemplateRef<any>): void {
    if (!this.canDecide(action)) {
      return;
    }
    this.action = action;
    this.confirming = true;
    const id = this.checkerInboxDetail.id;
    this.dialogRef = this.dialog.open(template, {
      width: '540px',
      maxWidth: 'calc(100vw - 32px)',
      maxHeight: '90vh',
      ariaLabel: `${action} request ${id}`,
    });
    this.dialogRef
      .afterClosed()
      .pipe(takeUntil(this.destroyed))
      .subscribe((confirmed) => {
        this.confirming = false;
        if (confirmed !== true || id !== this.checkerInboxDetail.id || !this.canDecide(action)) {
          return;
        }
        this.pending = true;
        this.error = '';
        this.notice = '';
        const request =
          action === 'delete' ? this.tasks.deleteMakerChecker(id) : this.tasks.executeMakerCheckerAction(id, action);
        request.pipe(takeUntil(this.destroyed)).subscribe({
          next: (result) => {
            if (action === 'delete') {
              this.pending = false;
              if (Number(result?.commandId) !== id) {
                this.markUncertain();
                return;
              }
              this.removed = true;
              this.notice = 'The pending request was deleted.';
              return;
            }
            this.tasks
              .getCheckerInboxDetail(id)
              .pipe(takeUntil(this.destroyed))
              .subscribe({
                next: (record) => {
                  this.pending = false;
                  const expected = action === 'approve' ? 'processed' : 'rejected';
                  if (record?.id !== id || String(record?.processingResult).toLowerCase() !== expected) {
                    this.markUncertain();
                    return;
                  }
                  this.readRecord(record);
                  this.notice =
                    action === 'approve'
                      ? 'Request approved. The change has been applied.'
                      : 'Request rejected. The change was not applied.';
                },
                error: () => {
                  this.pending = false;
                  this.markUncertain();
                },
              });
          },
          error: (failure) => {
            this.pending = false;
            if (!failure?.status || failure.status >= 500) {
              this.markUncertain();
              return;
            }
            this.error =
              failure.status === 403
                ? 'You are not permitted to make this decision.'
                : failure.status === 404
                ? 'This request is no longer awaiting approval. Refresh to check its status.'
                : 'The decision was rejected. Refresh and check the request before trying again.';
            this.uncertain = true;
          },
        });
      });
  }
  private markUncertain(): void {
    this.uncertain = true;
    this.error = 'The outcome could not be confirmed. Refresh the request before taking another action.';
  }
  refresh(): void {
    if (this.pending || this.confirming || this.removed || !Number.isSafeInteger(this.checkerInboxDetail.id)) {
      return;
    }
    const id = this.checkerInboxDetail.id;
    this.pending = true;
    this.tasks
      .getCheckerInboxDetail(id)
      .pipe(takeUntil(this.destroyed))
      .subscribe({
        next: (record) => {
          this.pending = false;
          if (record?.id !== id) {
            this.markUncertain();
            return;
          }
          this.readRecord(record);
          this.uncertain = false;
          this.error = '';
        },
        error: () => {
          this.pending = false;
          this.markUncertain();
        },
      });
  }
  ngOnDestroy(): void {
    this.destroyed.next();
    this.destroyed.complete();
    this.dialogRef?.close();
  }
}
