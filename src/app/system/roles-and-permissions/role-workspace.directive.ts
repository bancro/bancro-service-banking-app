import { Directive, OnInit, OnDestroy, TemplateRef } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { MatDialog, MatDialogRef } from '@angular/material/dialog';
import { Subject, Subscription, Observable } from 'rxjs';
import { finalize, takeUntil, timeout } from 'rxjs/operators';
import { AuthenticationService } from 'app/core/authentication/authentication.service';
import { ConfigurationWizardService } from 'app/configuration-wizard/configuration-wizard.service';
import { SystemService } from '../system.service';

@Directive()
export abstract class RoleWorkspaceDirective implements OnInit, OnDestroy {
  mode: 'list' | 'create' | 'edit' | 'view' = 'list';
  rows: any[] = [];
  record: any;
  permissions: any[] = [];
  draft = { name: '', description: '' };
  query = '';
  grouping = '';
  page = 0;
  pageSize = 10;
  editing = false;
  pending = false;
  loading = false;
  confirming = false;
  uncertain = false;
  error = '';
  notice = '';
  action = 'save';
  private original = '';
  private request: Subscription;
  private dialogRef: MatDialogRef<any>;
  private destroyed = new Subject<void>();
  constructor(
    protected route: ActivatedRoute,
    protected service: SystemService,
    protected router: Router,
    protected dialog: MatDialog,
    protected auth: AuthenticationService,
    public wizard: ConfigurationWizardService,
  ) {}
  ngOnInit(): void {
    this.route.data.pipe(takeUntil(this.destroyed)).subscribe((data) => {
      this.request?.unsubscribe();
      this.dialogRef?.close(false);
      this.pending = this.loading = this.confirming = this.uncertain = this.editing = false;
      this.error = this.notice = '';
      this.page = 0;
      this.rows = Array.isArray(data.roles) ? data.roles : [];
      this.loadRecord(data.roledetails || data.role || null);
    });
  }
  loadRecord(record: any): void {
    this.record = record;
    this.draft = { name: record?.name || '', description: record?.description || '' };
    this.permissions = (record?.permissionUsageData || []).map((p: any) => ({
      ...p,
      saved: p.selected === true,
      selected: p.selected === true,
    }));
    this.original = this.signature();
  }
  get title(): string {
    return this.mode === 'list'
      ? 'Roles & permissions'
      : this.mode === 'create'
      ? 'Create role'
      : this.mode === 'edit'
      ? 'Edit role description'
      : 'Role permissions';
  }
  has(permission: string): boolean {
    const p = this.auth.getCredentials()?.permissions || [];
    return p.includes('ALL_FUNCTIONS') || p.includes(permission);
  }
  get protectedRole(): boolean {
    return this.record?.id === 1 || this.record?.name?.toLowerCase() === 'super user';
  }
  get locked(): boolean {
    return this.pending || this.loading || this.confirming || this.uncertain || !!this.notice;
  }
  allowed(action: string): boolean {
    if (this.mode === 'create') {
      return action === 'save' && this.has('CREATE_ROLE');
    }
    if (!this.record?.id || this.protectedRole) {
      return false;
    }
    return this.has(
      {
        save: 'UPDATE_ROLE',
        permissions: 'UPDATE_ROLEPERMISSION',
        delete: 'DELETE_ROLE',
        enable: 'ENABLE_ROLE',
        disable: 'DISABLE_ROLE',
      }[action] || '__NONE__',
    );
  }
  get valid(): boolean {
    return (
      !!this.draft.name.trim() &&
      this.draft.name.trim().length <= 100 &&
      !!this.draft.description.trim() &&
      this.draft.description.trim().length <= 500
    );
  }
  get changes(): any[] {
    return this.permissions.filter((p) => p.selected !== p.saved);
  }
  signature(): string {
    return JSON.stringify({ draft: this.draft, permissions: this.permissions.map((p) => [p.code, p.selected]) });
  }
  get dirty(): boolean {
    return this.signature() !== this.original;
  }
  get groups(): string[] {
    return Array.from(new Set(this.permissions.map((p) => String(p.grouping || 'Other')))).sort();
  }
  label(code: string): string {
    return (code || '').replace(/_/g, ' ');
  }
  get filtered(): any[] {
    const q = this.query.trim().toLowerCase();
    return this.mode === 'list'
      ? this.rows.filter((r) =>
          [r.name, r.description, r.disabled ? 'disabled' : 'enabled'].join(' ').toLowerCase().includes(q),
        )
      : this.permissions.filter(
          (p) =>
            (!this.grouping || String(p.grouping || 'Other') === this.grouping) &&
            [p.code, p.grouping].join(' ').toLowerCase().includes(q),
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
  editPermissions(): void {
    if (this.allowed('permissions') && !this.locked) {
      this.editing = true;
      this.error = '';
    }
  }
  setPermission(permission: any, checked: boolean): void {
    if (this.editing && !this.locked && this.allowed('permissions') && this.permissions.includes(permission)) {
      permission.selected = checked === true;
    }
  }
  cancelPermissions(): void {
    if (this.pending || this.confirming) {
      return;
    }
    this.permissions.forEach((p) => (p.selected = p.saved));
    this.editing = false;
    this.error = '';
  }
  get guide(): boolean {
    return !!(this.wizard.showRolesandPermissionPage || this.wizard.showRolesandPermissionList);
  }
  guideStep(next: boolean): void {
    if (this.locked) {
      return;
    }
    this.wizard.showRolesandPermissionPage = this.wizard.showRolesandPermissionList = false;
    if (next) {
      this.wizard.showUsers = true;
    } else {
      this.wizard.showRolesandPermission = true;
    }
    this.router.navigate([next ? '/appusers' : '/system']);
  }
  back(): void {
    if (!this.pending && !this.confirming) {
      this.router.navigate(['/system/roles-and-permissions']);
    }
  }
  ready(action: string): boolean {
    return (
      this.allowed(action) &&
      (action === 'save'
        ? this.valid && this.dirty
        : action === 'permissions'
        ? this.editing && this.changes.length > 0
        : action === 'enable'
        ? this.record.disabled === true
        : action === 'disable'
        ? this.record.disabled !== true
        : action === 'delete')
    );
  }
  review(template: TemplateRef<any>, action: string = 'save'): void {
    if (this.locked || !this.ready(action)) {
      return;
    }
    this.action = action;
    this.confirming = true;
    this.error = '';
    const signature = this.signature();
    const id = this.record?.id;
    this.dialogRef = this.dialog.open(template, {
      width: '660px',
      maxWidth: 'calc(100vw - 32px)',
      maxHeight: '90vh',
      ariaLabel: 'Review role change',
      autoFocus: 'first-tabbable',
    });
    this.dialogRef
      .afterClosed()
      .pipe(takeUntil(this.destroyed))
      .subscribe((accepted) => {
        this.confirming = false;
        if (
          !accepted ||
          this.locked ||
          !this.ready(action) ||
          signature !== this.signature() ||
          id !== this.record?.id
        ) {
          return;
        }
        this.pending = true;
        let operation: Observable<any>;
        if (action === 'permissions') {
          const permissions: { [key: string]: boolean } = {};
          this.changes.forEach((p) => (permissions[p.code] = p.selected));
          operation = this.service.updateRolePermission(id, { permissions });
        } else if (action === 'delete') {
          operation = this.service.deleteRole(id);
        } else if (action === 'enable') {
          operation = this.service.enableRole(id);
        } else if (action === 'disable') {
          operation = this.service.disableRole(id);
        } else if (this.mode === 'create') {
          operation = this.service.createRole({
            name: this.draft.name.trim(),
            description: this.draft.description.trim(),
          });
        } else {
          operation = this.service.updateRole({ description: this.draft.description.trim() }, id);
        }
        this.request = operation
          .pipe(
            timeout(30000),
            takeUntil(this.destroyed),
            finalize(() => (this.pending = false)),
          )
          .subscribe({
            next: (result) => {
              if (!result?.resourceId) {
                this.notice = 'Request submitted for approval. Refresh the saved role after the decision.';
                return;
              }
              if (action === 'delete') {
                this.router.navigate(['/system/roles-and-permissions']);
                return;
              }
              if (this.mode !== 'view') {
                this.router.navigate(['/system/roles-and-permissions', result.resourceId]);
                return;
              }
              this.notice = 'Request accepted. Refresh to verify the saved role.';
              this.editing = false;
            },
            error: (e) => {
              this.uncertain = ![400, 401, 403, 404, 409, 422].includes(e?.status);
              this.error = this.uncertain
                ? 'The result is unconfirmed. Check the saved role before retrying.'
                : 'The request was rejected. Your draft is retained; check your access and role settings.';
            },
          });
      });
  }
  closeReview(accepted: boolean): void {
    this.dialogRef?.close(accepted);
  }
  refresh(): void {
    if (
      this.loading ||
      this.pending ||
      this.confirming ||
      (this.editing && this.dirty && !this.uncertain) ||
      !['list', 'view'].includes(this.mode)
    ) {
      return;
    }
    this.loading = true;
    this.error = '';
    this.request = (this.mode === 'list' ? this.service.getRoles() : this.service.getRole(this.record.id))
      .pipe(
        timeout(30000),
        takeUntil(this.destroyed),
        finalize(() => (this.loading = false)),
      )
      .subscribe({
        next: (data) => {
          if (this.mode === 'list') {
            this.rows = Array.isArray(data) ? data : [];
          } else {
            this.loadRecord(data);
          }
          this.notice = '';
          this.uncertain = this.editing = false;
          this.page = 0;
        },
        error: () => (this.error = 'Unable to refresh roles. Try again.'),
      });
  }
  ngOnDestroy(): void {
    this.destroyed.next();
    this.destroyed.complete();
    this.request?.unsubscribe();
    this.dialogRef?.close(false);
  }
}
