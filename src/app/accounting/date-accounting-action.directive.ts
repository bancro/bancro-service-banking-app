import { Directive, OnDestroy, OnInit, TemplateRef } from '@angular/core';
import { UntypedFormBuilder, UntypedFormGroup, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { MatDialog, MatDialogRef } from '@angular/material/dialog';
import { Subject } from 'rxjs';
import { finalize, takeUntil, timeout } from 'rxjs/operators';
import { AuthenticationService } from 'app/core/authentication/authentication.service';
import { SettingsService } from 'app/settings/settings.service';
import { AccountingService } from './accounting.service';
import { closureDate } from './closing-entries/closure-date';
@Directive()
export abstract class DateAccountingActionDirective implements OnInit, OnDestroy {
  provisioning = false;
  form: UntypedFormGroup;
  maxDate = '';
  pending = false;
  confirming = false;
  uncertain = false;
  error = '';
  notice = '';
  private destroyed = new Subject<void>();
  private dialogRef: MatDialogRef<any>;
  constructor(
    protected fb: UntypedFormBuilder,
    protected service: AccountingService,
    protected settings: SettingsService,
    protected router: Router,
    protected dialog: MatDialog,
    protected auth: AuthenticationService,
  ) {}
  ngOnInit(): void {
    // Obtain the effective server date before enabling an accounting request.
    // A shell/footer refresh can arrive after this component has initialized.
    this.form = this.fb.group({ date: ['', Validators.required], createjournalentries: [false] });
    if (!this.canSave) {
      return;
    }
    this.service
      .getProcessingDate()
      .pipe(timeout(10000), takeUntil(this.destroyed))
      .subscribe({
        next: (result) => {
          this.maxDate = closureDate(result?.businessDate);
          if (this.maxDate) {
            this.form.get('date').setValue(this.maxDate);
          } else {
            this.error =
              this.title + ' / Business date: the server returned an invalid date. Reload before continuing.';
          }
        },
        error: () => {
          this.error = this.title + ' / Business date: could not confirm the server date. Reload before continuing.';
        },
      });
  }
  get title(): string {
    return this.provisioning ? 'Create provisioning entry' : 'Periodic accruals';
  }
  get permission(): string {
    return this.provisioning ? 'CREATE_PROVISIONENTRIES' : 'EXECUTE_PERIODICACCRUALACCOUNTING';
  }
  get canSave(): boolean {
    const grants = this.auth.getCredentials()?.permissions || [];
    return grants.includes('ALL_FUNCTIONS') || grants.includes(this.permission);
  }
  get locked(): boolean {
    return this.pending || this.confirming || this.uncertain || !!this.notice || !this.canSave;
  }
  get validDate(): boolean {
    const date = closureDate(this.form?.value.date);
    return !!date && date >= '2000-01-01' && !!this.maxDate && date <= this.maxDate;
  }
  submit(template: TemplateRef<any>): void {
    if (this.locked) {
      return;
    }
    this.form.markAllAsTouched();
    this.error = '';
    if (this.form.invalid || !this.validDate || typeof this.form.value.createjournalentries !== 'boolean') {
      this.error = this.title + ' / Date: choose a valid date on or before the business date.';
      return;
    }
    const payload: any = { dateFormat: 'yyyy-MM-dd', locale: this.settings.language.code };
    payload[this.provisioning ? 'date' : 'tillDate'] = closureDate(this.form.value.date);
    if (this.provisioning) {
      payload.createjournalentries = this.form.value.createjournalentries;
    }
    this.confirming = true;
    this.dialogRef = this.dialog.open(template, {
      width: '560px',
      maxWidth: 'calc(100vw - 32px)',
      maxHeight: '90vh',
      ariaLabel: 'Review ' + this.title.toLowerCase(),
      autoFocus: 'first-tabbable',
    });
    this.dialogRef
      .afterClosed()
      .pipe(takeUntil(this.destroyed))
      .subscribe((confirmed) => {
        this.confirming = false;
        if (confirmed !== true || !this.canSave || this.pending || this.uncertain || this.notice) {
          return;
        }
        this.pending = true;
        const request = this.provisioning
          ? this.service.createProvisioningEntry(payload)
          : this.service.executePeriodicAccruals(payload);
        request
          .pipe(
            timeout(30000),
            takeUntil(this.destroyed),
            finalize(() => (this.pending = false)),
          )
          .subscribe({
            next: (result: any) => {
              if (this.provisioning && !result?.resourceId && !result?.commandId) {
                this.uncertain = true;
                this.error =
                  'Create provisioning entry / Result: no provision or approval reference was returned. ' +
                  'Review the provision list before trying again. Your selections are retained.';
                return;
              }
              this.notice = 'Request received. Review the operation status before submitting another request.';
              if (result?.rollbackTransaction === true) {
                this.notice = 'Request received for processing or approval. Completion has not been confirmed.';
              } else if (this.provisioning && result?.resourceId) {
                this.router.navigate(['/accounting/provisioning-entries/view', result.resourceId]);
              } else if (result?.commandId) {
                this.notice = 'Request received for processing or approval. Completion has not been confirmed.';
              }
            },
            error: (error: any) => {
              this.uncertain = ![400, 401, 403, 404, 409, 422].includes(error?.status);
              this.error = this.uncertain
                ? 'The outcome is unconfirmed. Review the operation status before trying again. Your date is retained.'
                : this.rejectionMessage(error);
            },
          });
      });
  }
  private rejectionMessage(error: any): string {
    const body = error?.error;
    const issues = Array.isArray(body?.errors) ? body.errors : [];
    const messages = issues
      .map((issue: any) => {
        const field = issue.parameterName;
        const label = field === 'date' || field === 'tillDate' ? 'Date' : field;
        return typeof issue.defaultUserMessage === 'string'
          ? (label ? label + ': ' : '') + issue.defaultUserMessage
          : '';
      })
      .filter(Boolean);
    const detail = messages.join(' ') || (typeof body?.defaultUserMessage === 'string' ? body.defaultUserMessage : '');
    return (
      this.title +
      ' / Request rejected. ' +
      (detail || 'Check the date, accounting setup and your access.') +
      ' Your selections are retained.'
    );
  }
  closeReview(confirmed: boolean): void {
    this.dialogRef?.close(confirmed);
  }
  cancel(): void {
    if (!this.pending && !this.confirming) {
      this.router.navigate([this.provisioning ? '/accounting/provisioning-entries' : '/accounting']);
    }
  }
  ngOnDestroy(): void {
    this.destroyed.next();
    this.destroyed.complete();
    this.dialogRef?.close();
  }
}
