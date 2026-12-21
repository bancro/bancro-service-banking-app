import { Component, OnDestroy, TemplateRef, ViewChild, ChangeDetectionStrategy } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { MatDialog, MatDialogRef } from '@angular/material/dialog';
import { Subject, Subscription } from 'rxjs';
import { finalize, takeUntil, timeout } from 'rxjs/operators';
import { AuthenticationService } from 'app/core/authentication/authentication.service';
import { AccountingService } from '../../accounting.service';
@Component({
  selector: 'mifosx-view-rule',
  templateUrl: './view-rule.component.html',
  styleUrls: ['./view-rule.component.scss'],
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: false,
})
export class ViewRuleComponent implements OnDestroy {
  accountingRule: any = {};
  pending = false;
  error = '';
  notice = '';
  @ViewChild('confirmation') confirmation: TemplateRef<any>;
  private destroyed = new Subject<void>();
  private request: Subscription;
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
      this.confirmationRef?.close();
      this.pending = false;
      this.error = '';
      this.notice = '';
      this.accountingRule = data.accountingRule || {};
    });
  }
  allowed(permission: string): boolean {
    const grants = this.auth.getCredentials()?.permissions || [];
    return !!this.accountingRule.id && (grants.includes('ALL_FUNCTIONS') || grants.includes(permission));
  }
  deleteAccountingRule(): void {
    if (this.pending || this.notice || !this.allowed('DELETE_ACCOUNTINGRULE')) {
      return;
    }
    this.error = '';
    this.confirmationRef = this.dialog.open(this.confirmation, {
      width: '520px',
      maxWidth: 'calc(100vw - 32px)',
      ariaLabelledBy: 'rule-confirm-title',
    });
  }
  cancel(): void {
    if (!this.pending) {
      this.confirmationRef?.close();
    }
  }
  confirm(): void {
    if (this.pending || this.notice || !this.allowed('DELETE_ACCOUNTINGRULE')) {
      return;
    }
    this.pending = true;
    this.error = '';
    if (this.confirmationRef) {
      this.confirmationRef.disableClose = true;
    }
    this.request = this.accountingService
      .deleteAccountingRule(this.accountingRule.id)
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
          this.confirmationRef?.close();
          if (!result?.resourceId) {
            this.notice = 'Delete request submitted for approval. The saved rule remains available until approval.';
            return;
          }
          this.router.navigate(['/accounting/accounting-rules']);
        },
        error: () => (this.error = 'The rule could not be deleted. Review its use and your access, then try again.'),
      });
  }
  ngOnDestroy(): void {
    this.destroyed.next();
    this.destroyed.complete();
    this.confirmationRef?.close();
  }
}
