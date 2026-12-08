import { Directive, OnInit, OnDestroy, TemplateRef } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { MatDialog, MatDialogRef } from '@angular/material/dialog';
import { Subject } from 'rxjs';
import { finalize, takeUntil, timeout } from 'rxjs/operators';
import { AuthenticationService } from 'app/core/authentication/authentication.service';
import { SettingsService } from 'app/settings/settings.service';
import { OrganizationService } from '../organization.service';
import { ConfigurationWizardService } from '../../configuration-wizard/configuration-wizard.service';
interface OfficeDraft {
  name: string;
  externalId: string;
  openingDate: string;
  parentId: number | null;
}
@Directive()
export abstract class OfficeFormDirective implements OnInit, OnDestroy {
  mode: 'create' | 'edit' | 'view' = 'create';
  id: number | null = null;
  parents: any[] = [];
  office: any;
  draft: OfficeDraft = { name: '', externalId: '', openingDate: '', parentId: null };
  saved: OfficeDraft = { name: '', externalId: '', openingDate: '', parentId: null };
  loaded = false;
  loading = false;
  pending = false;
  confirming = false;
  uncertain = false;
  notice = '';
  error = '';
  touched = false;
  private destroyed = new Subject<void>();
  private dialogRef: MatDialogRef<any>;
  constructor(
    protected route: ActivatedRoute,
    protected service: OrganizationService,
    protected router: Router,
    protected dialog: MatDialog,
    protected auth: AuthenticationService,
    protected settings: SettingsService,
    public guide: ConfigurationWizardService,
  ) {}
  get title(): string {
    return this.mode === 'create'
      ? 'Create office'
      : this.mode === 'edit'
      ? 'Edit office'
      : this.office?.name || 'Office details';
  }
  get canSave(): boolean {
    const grants = this.auth.getCredentials()?.permissions || [];
    return (
      grants.includes('ALL_FUNCTIONS') || grants.includes(this.mode === 'create' ? 'CREATE_OFFICE' : 'UPDATE_OFFICE')
    );
  }
  get locked(): boolean {
    return this.loading || this.pending || this.confirming || this.uncertain || !!this.notice;
  }
  get parentRequired(): boolean {
    return this.mode === 'create' || this.parents.length > 0;
  }
  get maxDate(): string {
    return this.isoDate(this.settings.businessDate);
  }
  isoDate(value: any): string {
    if (Array.isArray(value) && value.length === 3) {
      return value.map((v, i) => String(v).padStart(i === 0 ? 4 : 2, '0')).join('-');
    }
    if (value instanceof Date && !isNaN(value.getTime())) {
      return [
        value.getFullYear(),
        String(value.getMonth() + 1).padStart(2, '0'),
        String(value.getDate()).padStart(2, '0'),
      ].join('-');
    }
    return typeof value === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(value) ? value : '';
  }
  get normalized(): OfficeDraft {
    return { ...this.draft, name: this.draft.name.trim(), externalId: this.draft.externalId.trim() };
  }
  get dirty(): boolean {
    return JSON.stringify(this.normalized) !== JSON.stringify(this.saved);
  }
  get validDate(): boolean {
    const value = this.draft.openingDate;
    if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) {
      return false;
    }
    const parsed = new Date(value + 'T00:00:00');
    return this.isoDate(parsed) === value && !!this.maxDate && value <= this.maxDate;
  }
  get valid(): boolean {
    return (
      this.loaded &&
      this.normalized.name.length > 0 &&
      this.normalized.name.length <= 50 &&
      this.normalized.externalId.length <= 100 &&
      this.validDate &&
      (!this.parentRequired || this.parents.some((p) => p.id === this.draft.parentId))
    );
  }
  ngOnInit(): void {
    this.route.data
      .pipe(takeUntil(this.destroyed))
      .subscribe((data) =>
        this.accept(this.mode === 'create' ? data.offices : this.mode === 'edit' ? data.officeTemplate : data.office),
      );
  }
  accept(data: any): void {
    const parents = this.mode === 'create' ? data : this.mode === 'edit' ? data?.allowedParents : [];
    if (
      !Array.isArray(parents) ||
      parents.some((p) => !Number.isInteger(p?.id) || p.id < 1 || typeof p.name !== 'string') ||
      new Set(parents.map((p) => p.id)).size !== parents.length ||
      (this.mode !== 'create' &&
        (!Number.isInteger(data?.id) ||
          data.id < 1 ||
          typeof data.name !== 'string' ||
          !this.isoDate(data.openingDate)))
    ) {
      this.loaded = false;
      this.error = 'Office details could not be read. Refresh before editing.';
      return;
    }
    this.parents = parents.filter((p) => this.mode === 'create' || p.id !== data.id).map((p) => ({ ...p }));
    if (this.mode !== 'create') {
      const routeId = this.route.snapshot?.params?.officeId || this.route.parent?.snapshot?.params?.officeId;
      if (routeId && String(data.id) !== String(routeId)) {
        this.loaded = false;
        this.error = 'The loaded office does not match this page. Reopen the office directory.';
        return;
      }
      this.id = data.id;
      this.office = { ...data };
      this.saved = {
        name: data.name,
        externalId: data.externalId || '',
        openingDate: this.isoDate(data.openingDate),
        parentId: data.parentId || null,
      };
      this.draft = { ...this.saved };
    }
    this.loaded = true;
  }
  parentLabel(id: number | null): string {
    return this.parents.find((p) => p.id === id)?.name || this.office?.parentName || 'Head office';
  }
  discard(): void {
    if (!this.locked) {
      this.draft = { ...this.saved };
      this.touched = false;
      this.error = '';
    }
  }
  back(): void {
    if (!this.pending && !this.confirming) {
      this.router.navigate(['/organization/offices']);
    }
  }
  edit(): void {
    if (this.canSave && this.id && !this.locked) {
      this.router.navigate(['/organization/offices', this.id, 'edit']);
    }
  }
  continueSetup(): void {
    if (!this.locked && !this.dirty) {
      this.guide.showOfficeForm = false;
      this.guide.showAddEditCurrency = true;
      this.router.navigate(['/organization']);
    }
  }
  payload(): any {
    const draft = this.normalized,
      result: any = {};
    for (const key of ['name', 'externalId', 'openingDate'] as const) {
      if (this.mode === 'create' || draft[key] !== this.saved[key]) {
        result[key] = draft[key];
      }
    }
    if (this.parentRequired && (this.mode === 'create' || draft.parentId !== this.saved.parentId)) {
      result.parentId = draft.parentId;
    }
    if ('openingDate' in result) {
      result.dateFormat = 'yyyy-MM-dd';
      result.locale = this.settings.language.code;
    }
    return result;
  }
  refresh(): void {
    if (this.pending || this.confirming || this.loading || (this.dirty && !this.uncertain && !this.notice)) {
      return;
    }
    if (this.mode === 'create') {
      this.back();
      return;
    }
    this.loading = true;
    this.loaded = false;
    this.error = '';
    this.service
      .getOffice(String(this.id || this.route.snapshot?.params?.officeId), this.mode === 'edit')
      .pipe(
        timeout(30000),
        takeUntil(this.destroyed),
        finalize(() => (this.loading = false)),
      )
      .subscribe({
        next: (data) => {
          this.accept(data);
          if (this.loaded) {
            this.uncertain = false;
            this.notice = '';
          }
        },
        error: () => (this.error = 'Office could not be loaded. Try again.'),
      });
  }
  review(template: TemplateRef<any>): void {
    this.touched = true;
    if (this.mode === 'view' || !this.canSave || !this.valid || !this.dirty || this.locked) {
      return;
    }
    const payload = this.payload(),
      id = this.id,
      signature = JSON.stringify({ draft: this.draft, saved: this.saved, parents: this.parents });
    this.confirming = true;
    this.error = '';
    this.dialogRef = this.dialog.open(template, {
      width: '660px',
      maxWidth: 'calc(100vw - 32px)',
      maxHeight: '90vh',
      ariaLabel: 'Review office details',
    });
    this.dialogRef
      .afterClosed()
      .pipe(takeUntil(this.destroyed))
      .subscribe((accepted) => {
        this.confirming = false;
        if (
          !accepted ||
          !this.canSave ||
          !this.valid ||
          this.locked ||
          this.id !== id ||
          signature !== JSON.stringify({ draft: this.draft, saved: this.saved, parents: this.parents })
        ) {
          return;
        }
        this.pending = true;
        const request =
          this.mode === 'create' ? this.service.createOffice(payload) : this.service.updateOffice(String(id), payload);
        request
          .pipe(
            timeout(30000),
            takeUntil(this.destroyed),
            finalize(() => (this.pending = false)),
          )
          .subscribe({
            next: (result) => {
              if (result?.resourceId) {
                this.guide.showOfficeForm = false;
                this.router.navigate(['/organization/offices', result.resourceId, 'general']);
              } else {
                this.notice = result?.commandId
                  ? 'Submitted for approval. Check the office directory after the decision.'
                  : 'Request accepted. Check the office directory to confirm the saved record.';
              }
            },
            error: (e) => {
              this.uncertain = ![400, 401, 403, 404, 409, 422].includes(e?.status);
              this.error = this.uncertain
                ? 'The result is unconfirmed. Check the office directory before retrying.'
                : 'The request was rejected. Your draft is retained.';
            },
          });
      });
  }
  closeReview(accepted: boolean): void {
    this.dialogRef?.close(accepted);
  }
  ngOnDestroy(): void {
    this.destroyed.next();
    this.destroyed.complete();
    this.dialogRef?.close(false);
  }
}
