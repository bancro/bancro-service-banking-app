import { Directive, OnInit, OnDestroy, TemplateRef } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { MatDialog, MatDialogRef } from '@angular/material/dialog';
import { Subject } from 'rxjs';
import { finalize, takeUntil, timeout } from 'rxjs/operators';
import { AuthenticationService } from 'app/core/authentication/authentication.service';
import { OrganizationService } from '../organization.service';
import { ConfigurationWizardService } from '../../configuration-wizard/configuration-wizard.service';

interface CurrencyOption {
  code: string;
  name: string;
  displaySymbol?: string;
}
@Directive()
export abstract class CurrencyWorkspaceDirective implements OnInit, OnDestroy {
  editing = false;
  options: CurrencyOption[] = [];
  saved: string[] = [];
  draft: string[] = [];
  addition = '';
  query = '';
  page = 0;
  pageSize = 10;
  ascending = true;
  loaded = false;
  loading = false;
  pending = false;
  confirming = false;
  uncertain = false;
  notice = '';
  error = '';
  private destroyed = new Subject<void>();
  private dialogRef: MatDialogRef<any>;
  constructor(
    protected route: ActivatedRoute,
    protected service: OrganizationService,
    protected router: Router,
    protected dialog: MatDialog,
    protected auth: AuthenticationService,
    public guide: ConfigurationWizardService,
  ) {}
  ngOnInit(): void {
    const source = this.editing ? this.route.parent : this.route;
    source.data.pipe(takeUntil(this.destroyed)).subscribe((data) => this.accept(data.currencies));
  }
  get canUpdate(): boolean {
    const grants = this.auth.getCredentials()?.permissions || [];
    return grants.includes('ALL_FUNCTIONS') || grants.includes('UPDATE_CURRENCY');
  }
  get locked(): boolean {
    return this.loading || this.pending || this.confirming || this.uncertain || !!this.notice;
  }
  get dirty(): boolean {
    return JSON.stringify([...this.draft].sort()) !== JSON.stringify([...this.saved].sort());
  }
  get available(): CurrencyOption[] {
    return this.options.filter((c) => !this.draft.includes(c.code));
  }
  get added(): string[] {
    return this.draft.filter((code) => !this.saved.includes(code));
  }
  get removed(): string[] {
    return this.saved.filter((code) => !this.draft.includes(code));
  }
  get valid(): boolean {
    return (
      this.loaded &&
      this.draft.length > 0 &&
      new Set(this.draft).size === this.draft.length &&
      this.draft.every((code) => this.options.some((c) => c.code === code))
    );
  }
  get filtered(): CurrencyOption[] {
    const codes = this.editing ? this.draft : this.saved;
    const query = this.query.trim().toLowerCase();
    return this.options
      .filter((c) => codes.includes(c.code) && (c.name + ' ' + c.code).toLowerCase().includes(query))
      .sort((a, b) => (a.name.localeCompare(b.name) || a.code.localeCompare(b.code)) * (this.ascending ? 1 : -1));
  }
  get pages(): number {
    return Math.max(1, Math.ceil(this.filtered.length / this.pageSize));
  }
  get rows(): CurrencyOption[] {
    return this.filtered.slice(this.page * this.pageSize, (this.page + 1) * this.pageSize);
  }
  get guided(): boolean {
    return this.guide.showCurrencyPage || this.guide.showCurrencyList || this.guide.showCurrencyForm;
  }
  label(code: string): string {
    const c = this.options.find((row) => row.code === code);
    return c ? c.name + ' (' + c.code + ')' : code;
  }
  accept(data: any): void {
    const selected = data?.selectedCurrencyOptions,
      available = data?.currencyOptions;
    const validRows = (rows: any) =>
      Array.isArray(rows) &&
      rows.every(
        (c) => typeof c?.code === 'string' && !!c.code.trim() && typeof c.name === 'string' && !!c.name.trim(),
      ) &&
      new Set(rows.map((c) => c.code)).size === rows.length;
    if (!validRows(selected) || !validRows(available)) {
      this.loaded = false;
      this.error = 'Currency configuration could not be read. Refresh before editing.';
      return;
    }
    const combined = new Map<string, CurrencyOption>();
    [...available, ...selected].forEach((c) =>
      combined.set(c.code, { code: c.code, name: c.name, displaySymbol: c.displaySymbol }),
    );
    this.options = [...combined.values()].sort((a, b) => a.name.localeCompare(b.name));
    this.saved = selected.map((c: CurrencyOption) => c.code);
    this.draft = [...this.saved];
    this.addition = '';
    this.page = 0;
    this.loaded = true;
  }
  search(): void {
    this.page = 0;
  }
  sort(): void {
    this.ascending = !this.ascending;
    this.page = 0;
  }
  move(delta: number): void {
    this.page = Math.max(0, Math.min(this.pages - 1, this.page + delta));
  }
  add(): void {
    if (!this.editing || !this.canUpdate || this.locked || !this.available.some((c) => c.code === this.addition)) {
      return;
    }
    this.draft = [...this.draft, this.addition];
    this.addition = '';
    this.query = '';
    this.page = 0;
  }
  remove(code: string): void {
    if (!this.editing || !this.canUpdate || this.locked) {
      return;
    }
    this.draft = this.draft.filter((c) => c !== code);
    this.page = Math.min(this.page, this.pages - 1);
  }
  discard(): void {
    if (!this.locked) {
      this.draft = [...this.saved];
      this.addition = '';
      this.page = 0;
      this.error = '';
    }
  }
  back(): void {
    if (!this.pending && !this.confirming) {
      this.router.navigate([this.editing ? '/organization/currencies' : '/organization']);
    }
  }
  manage(): void {
    if (this.canUpdate && !this.locked) {
      this.guide.showCurrencyPage = false;
      this.guide.showCurrencyList = false;
      this.router.navigate(['/organization/currencies/manage']);
    }
  }
  finishGuide(): void {
    this.guide.showCurrencyPage = false;
    this.guide.showCurrencyList = false;
    this.guide.showCurrencyForm = false;
    this.guide.showCreateHoliday = true;
    this.router.navigate(['/organization']);
  }
  refresh(): void {
    if (this.loading || this.pending || this.confirming || (this.dirty && !this.uncertain && !this.notice)) {
      return;
    }
    this.loading = true;
    this.loaded = false;
    this.error = '';
    this.service
      .getCurrencies()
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
        error: () => (this.error = 'Currencies could not be loaded. Try again.'),
      });
  }
  review(template: TemplateRef<any>): void {
    if (!this.editing || !this.canUpdate || !this.valid || !this.dirty || this.locked) {
      return;
    }
    const payload = [...this.draft].sort(),
      signature = JSON.stringify({ saved: this.saved, options: this.options });
    this.confirming = true;
    this.error = '';
    this.dialogRef = this.dialog.open(template, {
      width: '640px',
      maxWidth: 'calc(100vw - 32px)',
      maxHeight: '90vh',
      ariaLabel: 'Review currency changes',
    });
    this.dialogRef
      .afterClosed()
      .pipe(takeUntil(this.destroyed))
      .subscribe((accepted) => {
        this.confirming = false;
        if (
          !accepted ||
          !this.canUpdate ||
          this.locked ||
          !this.valid ||
          JSON.stringify([...this.draft].sort()) !== JSON.stringify(payload) ||
          JSON.stringify({ saved: this.saved, options: this.options }) !== signature
        ) {
          return;
        }
        this.pending = true;
        this.service
          .updateCurrencies(payload)
          .pipe(
            timeout(30000),
            takeUntil(this.destroyed),
            finalize(() => (this.pending = false)),
          )
          .subscribe({
            next: (result) =>
              (this.notice =
                result?.commandId && !result?.resourceId
                  ? 'Submitted for approval. Refresh after the decision.'
                  : 'Request accepted. Refresh to verify the configured currencies.'),
            error: (e) => {
              this.uncertain = ![400, 401, 403, 404, 409, 422].includes(e?.status);
              this.error = this.uncertain
                ? 'The result is unconfirmed. Refresh saved currencies before retrying.'
                : 'The change was rejected. Your draft is retained.';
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
