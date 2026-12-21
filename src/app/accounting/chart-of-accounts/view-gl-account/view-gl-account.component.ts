import { Component, OnDestroy, TemplateRef, ViewChild, ChangeDetectionStrategy } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { MatDialog, MatDialogRef } from '@angular/material/dialog';
import { Subject, Subscription } from 'rxjs';
import { finalize, takeUntil, timeout } from 'rxjs/operators';
import { AuthenticationService } from 'app/core/authentication/authentication.service';
import { AccountingService } from '../../accounting.service';
@Component({
  selector: 'mifosx-view-gl-account',
  templateUrl: './view-gl-account.component.html',
  styleUrls: ['./view-gl-account.component.scss'],
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: false,
})
export class ViewGlAccountComponent implements OnDestroy {
  glAccount: any = {};
  pending = false;
  refreshing = false;
  error = '';
  notice = '';
  action: 'delete' | 'state' = 'state';
  @ViewChild('confirmation') confirmation: TemplateRef<any>;
  private destroyed = new Subject<void>();
  private request: Subscription;
  private refreshRequest: Subscription;
  private confirmationRef: MatDialogRef<any>;
  constructor(
    private accountingService: AccountingService,
    private route: ActivatedRoute,
    private router: Router,
    public dialog: MatDialog,
    private auth: AuthenticationService,
  ) {
    route.data.pipe(takeUntil(this.destroyed)).subscribe((data) => {
      this.request?.unsubscribe();
      this.refreshRequest?.unsubscribe();
      this.refreshing = false;
      this.confirmationRef?.close();
      this.pending = false;
      this.error = '';
      this.notice = '';
      this.glAccount = data.glAccountAndChartOfAccountsTemplate || {};
    });
  }
  allowed(permission: string): boolean {
    const grants = this.auth.getCredentials()?.permissions || [];
    return !!this.glAccount.id && (grants.includes('ALL_FUNCTIONS') || grants.includes(permission));
  }
  get actionLabel(): string {
    return this.action === 'delete' ? 'Delete account' : this.glAccount.disabled ? 'Enable account' : 'Disable account';
  }
  deleteGlAccount(): void {
    this.openConfirmation('delete');
  }
  changeGlAccountState(): void {
    this.openConfirmation('state');
  }
  openConfirmation(action: 'delete' | 'state'): void {
    if (
      this.pending ||
      this.refreshing ||
      this.notice ||
      !this.allowed(action === 'delete' ? 'DELETE_GLACCOUNT' : 'UPDATE_GLACCOUNT')
    ) {
      return;
    }
    this.action = action;
    this.error = '';
    this.confirmationRef = this.dialog.open(this.confirmation, {
      width: '520px',
      maxWidth: 'calc(100vw - 32px)',
      ariaLabelledBy: 'gl-confirm-title',
    });
  }
  cancel(): void {
    if (!this.pending) {
      this.confirmationRef?.close();
    }
  }
  confirm(): void {
    if (
      this.pending ||
      this.refreshing ||
      this.notice ||
      !this.allowed(this.action === 'delete' ? 'DELETE_GLACCOUNT' : 'UPDATE_GLACCOUNT')
    ) {
      return;
    }
    const id = this.glAccount.id;
    const deleting = this.action === 'delete';
    this.pending = true;
    this.error = '';
    if (this.confirmationRef) {
      this.confirmationRef.disableClose = true;
    }
    const call = deleting
      ? this.accountingService.deleteGlAccount(id)
      : this.accountingService.updateGlAccount(id, { disabled: !this.glAccount.disabled });
    this.request = call
      .pipe(
        timeout(30000),
        takeUntil(this.destroyed),
        finalize(() => {
          this.pending = false;
          if (this.confirmationRef) {
            this.confirmationRef.disableClose = false;
          }
        }),
      )
      .subscribe({
        next: (result: any) => {
          if (!result?.resourceId) {
            this.notice = 'Request submitted for approval. The saved account remains unchanged until approval.';
            this.confirmationRef?.close();
            return;
          }
          this.confirmationRef?.close();
          if (deleting) {
            this.router.navigate(['/accounting/chart-of-accounts']);
            return;
          }
          this.reload(id);
        },
        error: () =>
          (this.error =
            'The account could not be updated. It may be in use or require a different permission. No local status has been assumed.'),
      });
  }
  private reload(id: string): void {
    this.refreshing = true;
    this.refreshRequest = this.accountingService
      .getGlAccount(id, true)
      .pipe(
        timeout(30000),
        takeUntil(this.destroyed),
        finalize(() => (this.refreshing = false)),
      )
      .subscribe({
        next: (account) => {
          if (this.glAccount.id === account.id) {
            this.glAccount = account;
          }
        },
        error: () => {
          this.notice = 'The change was saved, but refreshing failed. Reopen this account to see its current state.';
        },
      });
  }
  ngOnDestroy(): void {
    this.destroyed.next();
    this.destroyed.complete();
    this.confirmationRef?.close();
  }
}
