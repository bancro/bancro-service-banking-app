import { Component, OnDestroy, TemplateRef, ViewChild, ChangeDetectionStrategy } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { UntypedFormGroup, UntypedFormBuilder, Validators } from '@angular/forms';
import { MatDialog, MatDialogRef } from '@angular/material/dialog';
import { Subject, Subscription } from 'rxjs';
import { finalize, takeUntil, timeout } from 'rxjs/operators';
import { AuthenticationService } from 'app/core/authentication/authentication.service';
import { SystemService } from 'app/system/system.service';

@Component({
  selector: 'mifosx-view-code',
  templateUrl: './view-code.component.html',
  styleUrls: ['./view-code.component.scss'],
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: false,
})
export class ViewCodeComponent implements OnDestroy {
  codeData: any = {};
  values: any[] = [];
  form: UntypedFormGroup;
  editingValue: any = null;
  deleteTarget: any = null;
  search = '';
  page = 0;
  readonly pageSize = 10;
  pending = false;
  loading = false;
  error = '';
  dialogError = '';
  notice = '';
  private destroyed = new Subject<void>();
  private request: Subscription;
  private activeDialog: MatDialogRef<any>;
  @ViewChild('valueDialog') valueDialog: TemplateRef<any>;
  @ViewChild('deleteDialog') deleteDialog: TemplateRef<any>;
  constructor(
    private route: ActivatedRoute,
    private service: SystemService,
    private router: Router,
    formBuilder: UntypedFormBuilder,
    private dialog: MatDialog,
    private auth: AuthenticationService,
  ) {
    this.form = formBuilder.group({
      name: ['', [Validators.required, Validators.pattern(/\S/), Validators.maxLength(100)]],
      description: ['', Validators.maxLength(500)],
      position: [
        0,
        [Validators.required, Validators.pattern(/^-?\d+$/), Validators.min(-2147483648), Validators.max(2147483647)],
      ],
      isActive: [true],
    });
    route.data.pipe(takeUntil(this.destroyed)).subscribe((data) => {
      this.request?.unsubscribe();
      this.activeDialog?.close();
      this.activeDialog = null;
      this.pending = false;
      this.loading = false;
      this.codeData = data.code || {};
      this.values = Array.isArray(data.codeValues) ? data.codeValues.map((value) => ({ ...value })) : [];
      this.search = '';
      this.page = 0;
      this.error = this.codeData.id ? '' : 'Code could not be loaded.';
      this.notice = '';
    });
  }
  can(permission: string): boolean {
    const permissions = this.auth.getCredentials()?.permissions || [];
    return permissions.includes('ALL_FUNCTIONS') || permissions.includes(permission);
  }
  get filtered(): any[] {
    const query = this.search.trim().toLowerCase();
    return this.values
      .filter((value) => !query || (value.name + ' ' + (value.description || '')).toLowerCase().includes(query))
      .sort((a, b) => (a.position || 0) - (b.position || 0) || String(a.name).localeCompare(String(b.name)));
  }
  get visible(): any[] {
    return this.filtered.slice(this.page * this.pageSize, (this.page + 1) * this.pageSize);
  }
  get lastVisible(): number {
    return Math.min((this.page + 1) * this.pageSize, this.filtered.length);
  }
  changePage(direction: number): void {
    const next = this.page + direction;
    if (next >= 0 && next * this.pageSize < this.filtered.length) {
      this.page = next;
    }
  }
  openValue(value?: any): void {
    if (
      !this.codeData.id ||
      this.pending ||
      this.loading ||
      this.activeDialog ||
      !this.can(value ? 'UPDATE_CODEVALUE' : 'CREATE_CODEVALUE')
    ) {
      return;
    }
    if (value && !this.values.some((item) => item.id === value.id)) {
      return;
    }
    this.editingValue = value ? { ...value } : null;
    this.dialogError = '';
    this.form.reset({
      name: value?.name || '',
      description: value?.description || '',
      position: value?.position ?? 0,
      isActive: value ? value.active === true : true,
    });
    this.activeDialog = this.dialog.open(this.valueDialog, {
      width: '600px',
      maxWidth: '95vw',
      maxHeight: '90vh',
      panelClass: 'bancro-dialog-panel',
      ariaLabelledBy: 'code-value-title',
    });
    this.activeDialog
      .afterClosed()
      .pipe(takeUntil(this.destroyed))
      .subscribe(() => {
        this.activeDialog = null;
        this.form.reset();
      });
  }
  closeDialog(): void {
    if (!this.pending) {
      this.activeDialog?.close();
    }
  }
  invalid(name: string): boolean {
    const field = this.form.get(name);
    return field.touched && field.invalid;
  }
  saveValue(): void {
    if (!this.activeDialog || this.pending || !this.can(this.editingValue ? 'UPDATE_CODEVALUE' : 'CREATE_CODEVALUE')) {
      return;
    }
    this.form.markAllAsTouched();
    if (this.form.invalid || (this.editingValue && !this.form.dirty)) {
      return;
    }
    const payload = { ...this.form.value, name: this.form.value.name.trim() };
    const codeId = this.codeData.id;
    const valueId = this.editingValue?.id;
    const operation = valueId
      ? this.service.updateCodeValue(codeId, valueId, payload)
      : this.service.createCodeValue(codeId, payload);
    this.pending = true;
    this.dialogError = '';
    this.activeDialog.disableClose = true;
    this.request = operation
      .pipe(
        timeout(30000),
        takeUntil(this.destroyed),
        finalize(() => {
          this.pending = false;
          if (this.activeDialog) {
            this.activeDialog.disableClose = false;
          }
        }),
      )
      .subscribe({
        next: () => {
          this.pending = false;
          this.activeDialog?.close();
          this.notice = 'Request submitted. The list shows saved values; changes awaiting approval may not appear yet.';
          this.reloadValues();
        },
        error: () =>
          (this.dialogError =
            'The value could not be saved. Check for a duplicate name or invalid fields. Your edits are retained.'),
      });
  }
  reloadValues(): void {
    if (!this.codeData.id || this.pending || this.loading) {
      return;
    }
    this.loading = true;
    this.error = '';
    this.request = this.service
      .getCodeValues(this.codeData.id)
      .pipe(
        timeout(15000),
        takeUntil(this.destroyed),
        finalize(() => (this.loading = false)),
      )
      .subscribe({
        next: (data) => {
          this.values = Array.isArray(data) ? data : [];
          this.page = 0;
        },
        error: () => {
          this.values = [];
          this.error = 'Values could not be refreshed. Try again to confirm the saved state.';
        },
      });
  }
  askDelete(value?: any): void {
    if (
      this.pending ||
      this.loading ||
      this.activeDialog ||
      !this.codeData.id ||
      !this.can(value ? 'DELETE_CODEVALUE' : 'DELETE_CODE') ||
      (!value && this.codeData.systemDefined)
    ) {
      return;
    }
    if (value && !this.values.some((item) => item.id === value.id)) {
      return;
    }
    this.deleteTarget = value ? { ...value } : null;
    this.dialogError = '';
    this.activeDialog = this.dialog.open(this.deleteDialog, {
      width: '540px',
      maxWidth: '95vw',
      panelClass: 'bancro-dialog-panel',
      ariaLabelledBy: 'code-delete-title',
    });
    this.activeDialog
      .afterClosed()
      .pipe(takeUntil(this.destroyed))
      .subscribe(() => (this.activeDialog = null));
  }
  confirmDelete(): void {
    if (
      !this.activeDialog ||
      this.pending ||
      !this.can(this.deleteTarget ? 'DELETE_CODEVALUE' : 'DELETE_CODE') ||
      (!this.deleteTarget && this.codeData.systemDefined)
    ) {
      return;
    }
    const target = this.deleteTarget;
    const operation = target
      ? this.service.deleteCodeValue(this.codeData.id, target.id)
      : this.service.deleteCode(this.codeData.id);
    this.pending = true;
    this.activeDialog.disableClose = true;
    this.request = operation
      .pipe(
        timeout(30000),
        takeUntil(this.destroyed),
        finalize(() => {
          this.pending = false;
          if (this.activeDialog) {
            this.activeDialog.disableClose = false;
          }
        }),
      )
      .subscribe({
        next: () => {
          this.pending = false;
          this.activeDialog?.close();
          if (target) {
            this.notice = 'Deletion submitted. The list shows saved values; approval may still be required.';
            this.reloadValues();
          } else {
            this.router.navigate(['/system/codes']);
          }
        },
        error: () =>
          (this.dialogError =
            'Deletion was not confirmed. This value may be in use. Close and refresh before trying again.'),
      });
  }
  ngOnDestroy(): void {
    this.destroyed.next();
    this.destroyed.complete();
    this.activeDialog?.close();
  }
}
