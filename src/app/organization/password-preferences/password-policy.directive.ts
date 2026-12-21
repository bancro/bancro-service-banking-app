import { Directive, OnInit, OnDestroy, TemplateRef } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { MatDialog, MatDialogRef } from '@angular/material/dialog';
import { Subject } from 'rxjs';
import { finalize, takeUntil, timeout } from 'rxjs/operators';
import { AuthenticationService } from 'app/core/authentication/authentication.service';
import { OrganizationService } from '../organization.service';

@Directive()
export abstract class PasswordPolicyDirective implements OnInit, OnDestroy {
  policies: any[] = [];
  selected: number | null = null;
  active: number | null = null;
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
  ) {}
  get canUpdate(): boolean {
    const p = this.auth.getCredentials()?.permissions || [];
    return p.includes('ALL_FUNCTIONS') || p.includes('UPDATE_PASSWORD_VALIDATION_POLICY');
  }
  get choice(): any {
    return this.policies.find((p) => p.id === this.selected);
  }
  get current(): any {
    return this.policies.find((p) => p.id === this.active);
  }
  get dirty(): boolean {
    return this.selected !== this.active;
  }
  get locked(): boolean {
    return this.loading || this.pending || this.confirming || this.uncertain || !!this.notice;
  }
  ngOnInit(): void {
    this.route.data.pipe(takeUntil(this.destroyed)).subscribe((data) => this.accept(data.passwordPreferencesTemplate));
  }
  accept(rows: any): void {
    if (
      !Array.isArray(rows) ||
      !rows.length ||
      rows.some(
        (p) => !Number.isInteger(p?.id) || typeof p.description !== 'string' || typeof p.active !== 'boolean',
      ) ||
      new Set(rows.map((p) => p.id)).size !== rows.length ||
      rows.filter((p) => p.active).length !== 1
    ) {
      this.loaded = false;
      this.error = 'The current password policy could not be identified. Refresh before editing.';
      return;
    }
    this.policies = rows.map((p) => ({
      ...p,
      description: p.description
        .replace('Password most be', 'Password must be')
        .replace('not more that 50', 'not more than 50'),
    }));
    this.active = rows.find((p) => p.active).id;
    this.selected = this.active;
    this.loaded = true;
  }
  refresh(): void {
    if (this.loading || this.pending || this.confirming || (this.dirty && !this.uncertain && !this.notice)) {
      return;
    }
    this.loading = true;
    this.loaded = false;
    this.error = '';
    this.service
      .getPasswordPreferencesTemplate()
      .pipe(
        timeout(30000),
        takeUntil(this.destroyed),
        finalize(() => (this.loading = false)),
      )
      .subscribe({
        next: (rows) => {
          this.accept(rows);
          if (this.loaded) {
            this.uncertain = false;
            this.notice = '';
          }
        },
        error: () => (this.error = 'Password policy could not be loaded. Try again.'),
      });
  }
  discard(): void {
    if (!this.pending && !this.confirming) {
      this.selected = this.active;
    }
  }
  back(): void {
    if (!this.pending && !this.confirming) {
      this.router.navigate(['/organization']);
    }
  }
  review(template: TemplateRef<any>): void {
    if (!this.loaded || !this.canUpdate || !this.choice || !this.dirty || this.locked) {
      return;
    }
    const id = this.selected;
    const signature = JSON.stringify(this.policies);
    this.confirming = true;
    this.error = '';
    this.dialogRef = this.dialog.open(template, {
      width: '640px',
      maxWidth: 'calc(100vw - 32px)',
      maxHeight: '90vh',
      ariaLabel: 'Review password policy',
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
          this.selected !== id ||
          signature !== JSON.stringify(this.policies)
        ) {
          return;
        }
        this.pending = true;
        this.service
          .updatePasswordPreferences({ validationPolicyId: id })
          .pipe(
            timeout(30000),
            takeUntil(this.destroyed),
            finalize(() => (this.pending = false)),
          )
          .subscribe({
            next: (result) => {
              this.notice =
                result?.commandId && !result?.resourceId
                  ? 'Submitted for approval. Refresh after the decision.'
                  : 'Request accepted. Refresh to verify the active policy.';
            },
            error: (e) => {
              this.uncertain = ![400, 401, 403, 404, 409, 422].includes(e?.status);
              this.error = this.uncertain
                ? 'The result is unconfirmed. Refresh the saved policy before retrying.'
                : 'The request was rejected. Your selection is retained.';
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
