import { closureDate } from '../closure-date';
import { Component, OnDestroy, TemplateRef, ViewChild, ChangeDetectionStrategy } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { MatDialog, MatDialogRef } from '@angular/material/dialog';
import { Subject, Subscription } from 'rxjs';
import { finalize, takeUntil, timeout } from 'rxjs/operators';
import { AuthenticationService } from 'app/core/authentication/authentication.service';
import { AccountingService } from '../../accounting.service';
@Component({
  selector: 'mifosx-view-closure',
  templateUrl: './view-closure.component.html',
  styleUrls: ['./view-closure.component.scss'],
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: false,
})
export class ViewClosureComponent implements OnDestroy {
  glAccountClosure: any = {};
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
      this.glAccountClosure = data.glAccountClosure || {};
    });
  }
  readonly date = closureDate;
  allowed(permission: string): boolean {
    const grants = this.auth.getCredentials()?.permissions || [];
    return !!this.glAccountClosure.id && (grants.includes('ALL_FUNCTIONS') || grants.includes(permission));
  }
  deleteAccountingClosure(): void {
    if (this.pending || this.notice || !this.allowed('DELETE_GLCLOSURE')) {
      return;
    }
    this.error = '';
    this.confirmationRef = this.dialog.open(this.confirmation, {
      width: '520px',
      maxWidth: 'calc(100vw - 32px)',
      ariaLabelledBy: 'closure-confirm-title',
    });
  }
  cancel(): void {
    if (!this.pending) {
      this.confirmationRef?.close();
    }
  }
  confirm(): void {
    if (this.pending || this.notice || !this.allowed('DELETE_GLCLOSURE')) {
      return;
    }
    this.pending = true;
    this.error = '';
    if (this.confirmationRef) {
      this.confirmationRef.disableClose = true;
    }
    this.request = this.accountingService
      .deleteAccountingClosure(this.glAccountClosure.id)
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
            this.notice =
              'Delete request submitted for approval. The saved closing entry remains available until approval.';
            return;
          }
          this.router.navigate(['/accounting/closing-entries']);
        },
        error: () =>
          (this.error =
            'The closing entry could not be deleted. Only the latest closure for an office can be removed; review your access and try again.'),
      });
  }
  ngOnDestroy(): void {
    this.destroyed.next();
    this.destroyed.complete();
    this.confirmationRef?.close();
  }
}
