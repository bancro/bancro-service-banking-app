import { Component, OnDestroy, TemplateRef, ViewChild, ChangeDetectionStrategy } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { MatDialog, MatDialogRef } from '@angular/material/dialog';
import { Subject, Subscription } from 'rxjs';
import { finalize, takeUntil, timeout } from 'rxjs/operators';
import { AuthenticationService } from 'app/core/authentication/authentication.service';
import { AccountingService } from '../../accounting.service';
@Component({
  selector: 'mifosx-view-financial-activity-mapping',
  templateUrl: './view-financial-activity-mapping.component.html',
  styleUrls: ['./view-financial-activity-mapping.component.scss'],
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: false,
})
export class ViewFinancialActivityMappingComponent implements OnDestroy {
  financialActivityAccount: any = {};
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
      this.financialActivityAccount = data.financialActivityAccount || {};
    });
  }
  get activityLabel(): string {
    return (this.financialActivityAccount.financialActivityData?.name || '—')
      .replace(/([a-z])([A-Z])/g, '$1 $2')
      .replace(/^./, (letter: string) => letter.toUpperCase());
  }
  allowed(permission: string): boolean {
    const grants = this.auth.getCredentials()?.permissions || [];
    return !!this.financialActivityAccount.id && (grants.includes('ALL_FUNCTIONS') || grants.includes(permission));
  }
  deleteFinancialActivityAccount(): void {
    if (this.pending || this.notice || !this.allowed('DELETE_FINANCIALACTIVITYACCOUNT')) {
      return;
    }
    this.error = '';
    this.confirmationRef = this.dialog.open(this.confirmation, {
      width: '520px',
      maxWidth: 'calc(100vw - 32px)',
      ariaLabelledBy: 'mapping-confirm-title',
    });
  }
  cancel(): void {
    if (!this.pending) {
      this.confirmationRef?.close();
    }
  }
  confirm(): void {
    if (this.pending || this.notice || !this.allowed('DELETE_FINANCIALACTIVITYACCOUNT')) {
      return;
    }
    this.pending = true;
    this.error = '';
    if (this.confirmationRef) {
      this.confirmationRef.disableClose = true;
    }
    this.request = this.accountingService
      .deleteFinancialActivityAccount(this.financialActivityAccount.id)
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
            this.notice = 'Delete request submitted for approval. The saved mapping remains available until approval.';
            return;
          }
          this.router.navigate(['/accounting/financial-activity-mappings']);
        },
        error: () => (this.error = 'The mapping could not be deleted. Review its use and your access, then try again.'),
      });
  }
  ngOnDestroy(): void {
    this.destroyed.next();
    this.destroyed.complete();
    this.confirmationRef?.close();
  }
}
