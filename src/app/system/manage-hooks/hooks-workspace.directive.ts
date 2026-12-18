import { Directive, OnInit, OnDestroy, TemplateRef } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { UntypedFormBuilder, UntypedFormGroup } from '@angular/forms';
import { MatDialog, MatDialogRef } from '@angular/material/dialog';
import { Subject, Subscription } from 'rxjs';
import { finalize, takeUntil, timeout } from 'rxjs/operators';
import { AuthenticationService } from 'app/core/authentication/authentication.service';
import { SystemService } from '../system.service';
import { AddEventDialogComponent } from './add-event-dialog/add-event-dialog.component';

@Directive()
export abstract class HooksWorkspaceDirective implements OnInit, OnDestroy {
  mode: 'list' | 'create' | 'edit' | 'view' = 'list';
  rows: any[] = [];
  record: any;
  template: any = {};
  form: UntypedFormGroup;
  config: UntypedFormGroup;
  fields: any[] = [];
  events: any[] = [];
  query = '';
  page = 0;
  pageSize = 10;
  loading = false;
  pending = false;
  confirming = false;
  uncertain = false;
  error = '';
  notice = '';
  dialogAction = 'save';
  private savedConfig: { [key: string]: string } = Object.create(null);
  private original = '';
  private destroyed = new Subject<void>();
  private changes: Subscription;
  private request: Subscription;
  private dialogRef: MatDialogRef<any>;
  constructor(
    protected route: ActivatedRoute,
    protected service: SystemService,
    protected router: Router,
    protected fb: UntypedFormBuilder,
    protected dialog: MatDialog,
    protected auth: AuthenticationService,
  ) {}
  ngOnInit(): void {
    this.route.data.pipe(takeUntil(this.destroyed)).subscribe((data) => {
      this.request?.unsubscribe();
      this.changes?.unsubscribe();
      this.dialogRef?.close(false);
      this.loading = this.pending = this.confirming = this.uncertain = false;
      this.error = this.notice = '';
      this.rows = Array.isArray(data.hooks) ? data.hooks : [];
      this.record = data.hook || null;
      this.template = data.hooksTemplate || {};
      this.events = (this.record?.events || []).map((e: any) => ({
        entityName: e.entityName,
        actionName: e.actionName,
      }));
      this.savedConfig = Object.create(null);
      (this.record?.config || []).forEach((field: any) => (this.savedConfig[field.fieldName] = field.fieldValue || ''));
      this.form = this.fb.group({
        name: [this.record?.name || (this.template.templates || []).find((t: any) => t.name === 'Web')?.name || ''],
        displayName: [this.record?.displayName || ''],
        isActive: [this.record?.isActive === true],
      });
      this.buildConfig(this.mode === 'edit');
      this.original = this.signature();
      this.page = 0;
      this.changes = this.form
        .get('name')
        .valueChanges.pipe(takeUntil(this.destroyed))
        .subscribe((name) => {
          if (this.mode === 'create') {
            this.buildConfig(false, name);
          }
        });
    });
  }
  get title(): string {
    return this.mode === 'list'
      ? 'Hooks'
      : this.mode === 'create'
      ? 'Create hook'
      : this.mode === 'edit'
      ? 'Edit hook'
      : 'Hook details';
  }
  has(permission: string): boolean {
    const p = this.auth.getCredentials()?.permissions || [];
    return p.includes('ALL_FUNCTIONS') || p.includes(permission);
  }
  get locked(): boolean {
    return this.loading || this.pending || this.confirming || this.uncertain || !!this.notice;
  }
  get canSave(): boolean {
    return this.has((this.mode === 'edit' ? 'UPDATE' : 'CREATE') + '_HOOK');
  }
  secret(name: string): boolean {
    return /token|password|secret/i.test(name);
  }
  private buildConfig(edit: boolean, name: string = this.form.get('name').value): void {
    const selected = (this.template.templates || []).find((t: any) => t.name === name);
    this.fields = selected?.schema || [];
    const controls: any = {};
    this.fields.forEach(
      (field) =>
        (controls[field.fieldName] = [
          edit && !this.secret(field.fieldName) ? this.savedConfig[field.fieldName] || '' : '',
        ]),
    );
    this.config = this.fb.group(controls);
  }
  retained(name: string): boolean {
    return this.mode === 'edit' && this.secret(name) && !!this.savedConfig[name];
  }
  private value(name: string): string {
    const value = String(this.config.value[name] || '');
    return this.secret(name) ? value || (this.mode === 'edit' ? this.savedConfig[name] || '' : '') : value.trim();
  }
  private urlValid(value: string): boolean {
    try {
      const url = new URL(value);
      return ['http:', 'https:'].includes(url.protocol) && !!url.hostname && !url.username && !url.password;
    } catch {
      return false;
    }
  }
  validEvent(e: any): boolean {
    return (
      !!e &&
      (this.template.groupings || []).some((g: any) =>
        (g.entities || []).some(
          (entity: any) => entity.name === e.entityName && (entity.actions || []).includes(e.actionName),
        ),
      )
    );
  }
  get valid(): boolean {
    const v = this.form?.value;
    return (
      !!v &&
      this.canSave &&
      ['create', 'edit'].includes(this.mode) &&
      (this.mode !== 'edit' || (this.record?.id > 0 && v.name === this.record.name)) &&
      (this.template.templates || []).some((t: any) => t.name === v.name) &&
      typeof v.displayName === 'string' &&
      v.displayName.trim().length > 0 &&
      v.displayName.trim().length <= 100 &&
      typeof v.isActive === 'boolean' &&
      this.events.length > 0 &&
      this.events.every((e) => this.validEvent(e)) &&
      new Set(this.events.map((e) => e.entityName + '|' + e.actionName)).size === this.events.length &&
      this.fields.every((field) => {
        const value = this.value(field.fieldName);
        return (
          (field.optional || !!value) &&
          value.length <= 100 &&
          (field.fieldName !== 'Content Type' || ['json', 'form'].includes(value.toLowerCase())) &&
          (field.fieldName !== 'Payload URL' || this.urlValid(value))
        );
      })
    );
  }
  signature(): string {
    return JSON.stringify({ form: this.form?.value, config: this.config?.value, events: this.events });
  }
  get changed(): boolean {
    return this.mode !== 'edit' || this.signature() !== this.original;
  }
  get filtered(): any[] {
    const q = this.query.trim().toLowerCase();
    return this.rows.filter((row) =>
      [row.name, row.displayName, row.isActive ? 'active' : 'inactive'].join(' ').toLowerCase().includes(q),
    );
  }
  get visibleRows(): any[] {
    return this.filtered.slice(this.page * this.pageSize, (this.page + 1) * this.pageSize);
  }
  filter(): void {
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
    if (Number.isInteger(next) && next >= 0 && next * this.pageSize < this.filtered.length) {
      this.page = next;
    }
  }
  addEvent(): void {
    if (this.locked || !this.canSave || !['create', 'edit'].includes(this.mode)) {
      return;
    }
    this.confirming = true;
    this.dialogRef = this.dialog.open(AddEventDialogComponent, {
      data: this.template,
      width: '560px',
      maxWidth: 'calc(100vw - 32px)',
      maxHeight: '90vh',
      ariaLabel: 'Add hook event',
      autoFocus: 'first-tabbable',
    });
    this.dialogRef
      .afterClosed()
      .pipe(takeUntil(this.destroyed))
      .subscribe((value) => {
        this.confirming = false;
        const event = { entityName: value?.entity, actionName: value?.action };
        if (!value || this.locked || !this.canSave || !this.validEvent(event)) {
          return;
        }
        if (this.events.some((e) => e.entityName === event.entityName && e.actionName === event.actionName)) {
          this.error = 'This event is already selected.';
          return;
        }
        this.events = [...this.events, event];
        this.error = '';
      });
  }
  removeEvent(index: number): void {
    if (
      !this.locked &&
      this.canSave &&
      ['create', 'edit'].includes(this.mode) &&
      Number.isInteger(index) &&
      index >= 0 &&
      index < this.events.length
    ) {
      this.events = this.events.filter((_, i) => i !== index);
    }
  }
  private payload(): any {
    const v = this.form.value;
    const config: any = Object.create(null);
    this.fields.forEach((field) => {
      const value = this.value(field.fieldName);
      if (value || !field.optional) {
        config[field.fieldName] = field.fieldName === 'Content Type' ? value.toLowerCase() : value;
      }
    });
    return {
      name: v.name,
      displayName: v.displayName.trim(),
      isActive: v.isActive,
      events: this.events.map((e) => ({ ...e })),
      config,
    };
  }
  review(template: TemplateRef<any>): void {
    if (this.locked || !this.canSave) {
      return;
    }
    this.error = '';
    if (!this.valid || !this.changed) {
      this.error =
        'Complete the required fields, use a valid HTTP(S) destination and select at least one supported event.';
      return;
    }
    const signature = this.signature();
    this.dialogAction = 'save';
    this.confirming = true;
    this.dialogRef = this.dialog.open(template, {
      width: '600px',
      maxWidth: 'calc(100vw - 32px)',
      maxHeight: '90vh',
      ariaLabel: 'Review hook',
      autoFocus: 'first-tabbable',
    });
    this.dialogRef
      .afterClosed()
      .pipe(takeUntil(this.destroyed))
      .subscribe((yes) => {
        this.confirming = false;
        if (yes !== true || this.locked || !this.valid || !this.canSave || signature !== this.signature()) {
          return;
        }
        this.pending = true;
        const payload = this.payload();
        const request =
          this.mode === 'edit'
            ? this.service.updateHook(String(this.record.id), payload)
            : this.service.createHook(payload);
        this.request = request
          .pipe(
            timeout(30000),
            takeUntil(this.destroyed),
            finalize(() => (this.pending = false)),
          )
          .subscribe({
            next: (result) => {
              this.notice = result?.resourceId
                ? 'Hook saved.'
                : 'Request submitted for approval. The saved hook may be unchanged.';
              if (result?.resourceId) {
                this.router.navigate(['/system/hooks', result.resourceId]);
              }
            },
            error: (error) => this.fail(error),
          });
      });
  }
  remove(template: TemplateRef<any>): void {
    if (this.locked || this.mode !== 'view' || !this.record?.id || !this.has('DELETE_HOOK')) {
      return;
    }
    const id = this.record.id;
    this.dialogAction = 'delete';
    this.confirming = true;
    this.dialogRef = this.dialog.open(template, {
      width: '560px',
      maxWidth: 'calc(100vw - 32px)',
      maxHeight: '90vh',
      ariaLabel: 'Delete hook',
      autoFocus: 'first-tabbable',
    });
    this.dialogRef
      .afterClosed()
      .pipe(takeUntil(this.destroyed))
      .subscribe((yes) => {
        this.confirming = false;
        if (yes !== true || this.locked || !this.has('DELETE_HOOK') || this.record?.id !== id) {
          return;
        }
        this.pending = true;
        this.request = this.service
          .deleteHook(String(id))
          .pipe(
            timeout(30000),
            takeUntil(this.destroyed),
            finalize(() => (this.pending = false)),
          )
          .subscribe({
            next: (result) => {
              this.notice = result?.resourceId ? 'Hook deleted.' : 'Deletion request submitted for approval.';
              if (result?.resourceId) {
                this.router.navigate(['/system/hooks']);
              }
            },
            error: (error) => this.fail(error),
          });
      });
  }
  closeReview(value: boolean): void {
    this.dialogRef?.close(value);
  }
  private fail(error: any): void {
    this.uncertain = ![400, 401, 403, 404, 409, 422].includes(error?.status);
    this.error = this.uncertain
      ? 'The result is unconfirmed. Review the saved hook before trying again.'
      : 'The request was rejected. Check your access, settings and duplicate names. Your draft is retained.';
  }
  refresh(): void {
    if (this.loading || this.pending || this.confirming || !['list', 'view'].includes(this.mode)) {
      return;
    }
    this.loading = true;
    this.error = '';
    const request = this.mode === 'list' ? this.service.getHooks() : this.service.getHook(String(this.record?.id));
    this.request = request
      .pipe(
        timeout(30000),
        takeUntil(this.destroyed),
        finalize(() => (this.loading = false)),
      )
      .subscribe({
        next: (value) => {
          if (this.mode === 'list') {
            this.rows = Array.isArray(value) ? value : [];
            this.page = 0;
          } else {
            this.record = value;
            this.events = (value.events || []).map((e: any) => ({ ...e }));
          }
          this.uncertain = false;
        },
        error: () => (this.error = 'Could not refresh hooks. Try again.'),
      });
  }
  display(field: any): string {
    if (this.secret(field.fieldName)) {
      return field.fieldValue ? 'Configured' : 'Not configured';
    }
    return field.fieldValue || '—';
  }
  cancel(): void {
    if (!this.pending && !this.confirming) {
      this.router.navigate(['/system/hooks']);
    }
  }
  ngOnDestroy(): void {
    this.destroyed.next();
    this.destroyed.complete();
    this.changes?.unsubscribe();
    this.request?.unsubscribe();
    this.dialogRef?.close(false);
  }
}
