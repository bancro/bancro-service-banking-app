import { Component, OnDestroy, OnInit, TemplateRef, ViewChild, ChangeDetectionStrategy } from '@angular/core';
import { UntypedFormBuilder, UntypedFormGroup, Validators } from '@angular/forms';
import { formatDate } from '@angular/common';
import { MatDialog, MatDialogRef } from '@angular/material/dialog';
import { forkJoin, Subject, Subscription } from 'rxjs';
import { takeUntil, timeout } from 'rxjs/operators';
import { AuthenticationService } from 'app/core/authentication/authentication.service';
import { SettingsService } from 'app/settings/settings.service';
import { TemplatesService } from '../templates.service';
import { EmailRulesService } from './email-rules.service';

@Component({
  selector: 'mifosx-email-rules',
  templateUrl: './email-rules.component.html',
  styleUrls: ['./email-rules.component.scss'],
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: false,
})
export class EmailRulesComponent implements OnInit, OnDestroy {
  @ViewChild('stateDialog') stateDialog: TemplateRef<any>;
  rules: any[] = [];
  templates: any[] = [];
  actions: any[] = [];
  form: UntypedFormGroup;
  editorOpen = false;
  editingId: number;
  loading = false;
  pending = false;
  error = '';
  notice = '';
  search = '';
  pageIndex = 0;
  pageSize = 10;
  stateRule: any;
  stateCommand = '';
  stateDate = '';
  stateError = '';
  private dialogRef: MatDialogRef<any>;
  private request: Subscription;
  private destroyed = new Subject<void>();
  readonly supportedActions = ['Loan Approved - Email', 'Loan Rejected - Email', 'Loan Repayment - Email'];
  constructor(
    private fb: UntypedFormBuilder,
    private service: EmailRulesService,
    private templateService: TemplatesService,
    private auth: AuthenticationService,
    private settings: SettingsService,
    private dialog: MatDialog,
  ) {}
  can(action: string): boolean {
    const permissions = this.auth.getCredentials()?.permissions || [];
    return permissions.includes('ALL_FUNCTIONS') || permissions.includes(action + '_EMAIL_CAMPAIGN');
  }
  params(row: any): any {
    try {
      return JSON.parse(row.paramValue || '{}');
    } catch {
      return {};
    }
  }
  actionLabel(row: any): string {
    return String(this.params(row).reportName || 'Existing action').replace(' - Email', '');
  }
  get filtered(): any[] {
    const term = this.search.trim().toLowerCase();
    return this.rules.filter((row) =>
      [row.campaignName, this.actionLabel(row), this.params(row).templateName].some((value) =>
        String(value || '')
          .toLowerCase()
          .includes(term),
      ),
    );
  }
  get rows(): any[] {
    return this.filtered.slice(this.pageIndex * this.pageSize, (this.pageIndex + 1) * this.pageSize);
  }
  get selectedTemplate(): any {
    return this.templates.find((item) => item.id === this.form?.value.templateId);
  }
  ngOnInit() {
    this.load();
  }
  load() {
    if (this.pending) {
      return;
    }
    this.request?.unsubscribe();
    this.loading = true;
    this.error = '';
    this.rules = [];
    this.request = forkJoin([this.service.list(), this.service.actions(), this.templateService.getTemplates()])
      .pipe(timeout(15000), takeUntil(this.destroyed))
      .subscribe({
        next: ([rules, actions, templates]) => {
          this.rules = (Array.isArray(rules) ? rules : []).filter((row) => row.campaignType === 3);
          this.actions = (Array.isArray(actions) ? actions : []).filter((row) =>
            this.supportedActions.includes(row.reportName),
          );
          this.templates = (Array.isArray(templates) ? templates : []).filter(
            (row) => row.type === 'Email' && row.entity !== 'user',
          );
          this.pageIndex = 0;
          this.loading = false;
        },
        error: () => {
          this.loading = false;
          this.error = 'Email rules could not be loaded. Check your access and try again.';
        },
      });
  }
  edit(row?: any) {
    if (this.pending || !this.can(row ? 'UPDATE' : 'CREATE') || row?.campaignStatus?.id === 300) {
      return;
    }
    const parameters = row ? this.params(row) : {};
    this.editingId = row?.id;
    this.form = this.fb.group({
      campaignName: [
        row?.campaignName || '',
        [Validators.required, Validators.pattern(/.*\S.*/), Validators.maxLength(100)],
      ],
      businessRuleId: [row?.businessRuleId || null, Validators.required],
      templateId: [Number(parameters.templateId) || null, Validators.required],
      emailSubject: [
        row?.emailSubject || '',
        [Validators.required, Validators.pattern(/.*\S.*/), Validators.maxLength(50)],
      ],
    });
    this.editorOpen = true;
    this.error = '';
    this.notice = '';
  }
  cancel() {
    if (!this.pending) {
      this.editorOpen = false;
      this.editingId = undefined;
      this.error = '';
    }
  }
  save() {
    if (!this.editorOpen || !this.form || this.pending || !this.can(this.editingId ? 'UPDATE' : 'CREATE')) {
      return;
    }
    this.form.markAllAsTouched();
    const value = this.form.getRawValue();
    const action = this.actions.find((item) => item.reportId === value.businessRuleId);
    const template = this.selectedTemplate;
    if (this.form.invalid || !action || !template) {
      this.error = 'Choose an available action and email template, and complete the required fields.';
      return;
    }
    this.pending = true;
    this.error = '';
    const payload = {
      campaignName: value.campaignName.trim(),
      campaignType: 3,
      businessRuleId: action.reportId,
      emailSubject: value.emailSubject.trim(),
      emailMessage: template.text,
      paramValue: JSON.stringify({
        reportName: action.reportName,
        templateId: String(template.id),
        templateName: template.name,
      }),
      locale: 'en',
      dateFormat: 'yyyy-MM-dd',
    };
    this.service
      .save(payload, this.editingId)
      .pipe(timeout(30000), takeUntil(this.destroyed))
      .subscribe({
        next: (result: any) => {
          this.pending = false;
          this.editorOpen = false;
          this.notice = result?.resourceId
            ? 'Rule saved. Review it before enabling automatic messages.'
            : 'Request submitted. Refresh to check its approval status.';
          this.load();
        },
        error: () => {
          this.pending = false;
          this.error =
            'The save could not be confirmed. Your entries are retained; check the saved rules before retrying.';
        },
      });
  }
  requestState(row: any) {
    const command =
      row.campaignStatus?.id === 300 ? 'close' : row.campaignStatus?.id === 600 ? 'reactivate' : 'activate';
    if (this.pending || !this.can(command.toUpperCase())) {
      return;
    }
    this.stateRule = row;
    this.stateCommand = command;
    this.stateError = '';
    const businessDate = this.settings.businessDate;
    this.stateDate = businessDate && !isNaN(businessDate.getTime()) ? formatDate(businessDate, 'yyyy-MM-dd', 'en') : '';
    this.dialogRef = this.dialog.open(this.stateDialog, {
      width: '560px',
      maxWidth: 'calc(100vw - 32px)',
      disableClose: true,
      panelClass: 'bancro-form-dialog',
    });
  }
  closeDialog() {
    if (!this.pending) {
      this.dialogRef?.close();
    }
  }
  confirmState() {
    if (
      !this.stateRule ||
      this.pending ||
      !this.can(this.stateCommand.toUpperCase()) ||
      !/^\d{4}-\d{2}-\d{2}$/.test(this.stateDate)
    ) {
      return;
    }
    this.pending = true;
    this.stateError = '';
    this.service
      .changeState(this.stateRule.id, this.stateCommand, this.stateDate)
      .pipe(timeout(30000), takeUntil(this.destroyed))
      .subscribe({
        next: () => {
          this.pending = false;
          this.dialogRef?.close();
          this.notice = 'Rule change submitted. The list shows the saved status.';
          this.load();
        },
        error: () => {
          this.pending = false;
          this.stateError = 'This change could not be confirmed. Check the rule status before retrying.';
        },
      });
  }
  stateLabel(row: any): string {
    return row.campaignStatus?.id === 300 ? 'Enabled' : row.campaignStatus?.id === 600 ? 'Closed' : 'Draft';
  }
  ngOnDestroy() {
    this.request?.unsubscribe();
    this.destroyed.next();
    this.destroyed.complete();
    this.dialogRef?.close();
  }
}
