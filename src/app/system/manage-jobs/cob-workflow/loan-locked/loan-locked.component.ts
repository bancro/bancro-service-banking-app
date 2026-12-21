import { Component, Input, OnDestroy, OnInit, ChangeDetectionStrategy } from '@angular/core';
import { MatDialog } from '@angular/material/dialog';
import { Router } from '@angular/router';
import { Subject } from 'rxjs';
import { takeUntil } from 'rxjs/operators';
import { AuthenticationService } from 'app/core/authentication/authentication.service';
import { LoansService } from 'app/loans/loans.service';
import { ConfirmationDialogComponent } from 'app/shared/confirmation-dialog/confirmation-dialog.component';
import { ErrorDialogComponent } from 'app/shared/error-dialog/error-dialog.component';
import { SystemService } from 'app/system/system.service';
import { TasksService } from 'app/tasks/tasks.service';

@Component({
  selector: 'mifosx-loan-locked',
  templateUrl: './loan-locked.component.html',
  styleUrls: ['./loan-locked.component.scss'],
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: false,
})
export class LoanLockedComponent implements OnInit, OnDestroy {
  @Input() canProcess = true;
  loans: any[] = [];
  selected = new Set<number>();
  currentPage = 0;
  pageSize = 25;
  hasNextPage = false;
  filter = '';
  loading = false;
  pending = false;
  opening = false;
  error = '';
  notice = '';
  private destroyed = new Subject<void>();
  constructor(
    private router: Router,
    private loansService: LoansService,
    private systemService: SystemService,
    private tasksService: TasksService,
    private dialog: MatDialog,
    private auth: AuthenticationService,
  ) {}
  get canExecute(): boolean {
    const permissions = this.auth.getCredentials()?.permissions || [];
    return permissions.includes('ALL_FUNCTIONS') || permissions.includes('EXECUTE_INLINE_JOB');
  }
  get visibleLoans(): any[] {
    const search = this.filter.trim().toLowerCase();
    return this.loans.filter(
      (loan) =>
        !search ||
        String(loan.loanId).includes(search) ||
        String(loan.error || '')
          .toLowerCase()
          .includes(search),
    );
  }
  get canSelect(): boolean {
    return this.canExecute && this.canProcess && !this.loading && !this.pending && !this.error;
  }
  get allSelected(): boolean {
    return this.visibleLoans.length > 0 && this.visibleLoans.every((loan) => this.selected.has(loan.loanId));
  }
  ngOnInit(): void {
    this.getLoansLocked(0);
  }
  getLoansLocked(page: number): void {
    if (this.loading || this.pending || !Number.isInteger(page) || page < 0) {
      return;
    }
    this.loading = true;
    this.error = '';
    this.loans = [];
    this.selected.clear();
    this.hasNextPage = false;
    this.filter = '';
    this.tasksService
      .getAllLoansLocked(page, this.pageSize)
      .pipe(takeUntil(this.destroyed))
      .subscribe({
        next: (data) => {
          this.loans = data.content || [];
          this.currentPage = page;
          this.loading = false;
          this.hasNextPage = this.loans.length === this.pageSize;
        },
        error: () => {
          this.loading = false;
          this.error = 'Locked loans could not be loaded. Refresh to try again.';
        },
      });
  }
  changePageSize(value: string): void {
    const size = Number(value);
    if (this.loading || this.pending || ![10, 25, 50, 100].includes(size)) {
      return;
    }
    this.pageSize = size;
    this.getLoansLocked(0);
  }
  applyFilter(value: string): void {
    if (this.pending || this.loading) {
      return;
    }
    this.filter = value;
    this.selected.clear();
  }
  toggle(loan: any): void {
    if (!this.canSelect || !this.visibleLoans.some((row) => row.loanId === loan.loanId)) {
      return;
    }
    if (this.selected.has(loan.loanId)) {
      this.selected.delete(loan.loanId);
    } else {
      this.selected.add(loan.loanId);
    }
  }
  masterToggle(): void {
    if (!this.canSelect) {
      return;
    }
    if (this.allSelected) {
      this.selected.clear();
    } else {
      this.selected = new Set(this.visibleLoans.map((loan) => loan.loanId));
    }
  }
  showDetails(loan: any): void {
    const value = String(loan.stacktrace || loan.error || 'No error details were recorded.');
    const safe = value.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
    this.dialog.open(ErrorDialogComponent, {
      width: '960px',
      maxWidth: '95vw',
      maxHeight: '85vh',
      data: '<pre><code>' + safe + '</code></pre>',
    });
  }
  viewLoanAccount(loan: any): void {
    if (this.opening) {
      return;
    }
    this.opening = true;
    this.loansService
      .getLoanAccountDetails(loan.loanId)
      .pipe(takeUntil(this.destroyed))
      .subscribe({
        next: (data) => {
          this.opening = false;
          if (data.clientId) {
            this.router.navigateByUrl('/clients/' + data.clientId + '/loans-accounts/' + loan.loanId + '/general');
          } else {
            this.notice = 'No customer profile was returned for this loan account.';
          }
        },
        error: () => {
          this.opening = false;
          this.notice = 'The loan account could not be opened. Try again.';
        },
      });
  }
  runInlineCOB(): void {
    if (!this.canSelect || !this.selected.size) {
      return;
    }
    const loanIds = this.visibleLoans.filter((loan) => this.selected.has(loan.loanId)).map((loan) => loan.loanId);
    if (!loanIds.length) {
      return;
    }
    this.pending = true;
    this.dialog
      .open(ConfirmationDialogComponent, {
        width: '560px',
        maxWidth: '95vw',
        data: {
          heading: 'Start inline processing',
          type: 'warning',
          dialogContext: 'Start close-of-business processing for the selected loan IDs: ' + loanIds.join(', '),
        },
      })
      .afterClosed()
      .pipe(takeUntil(this.destroyed))
      .subscribe((response) => {
        if (!response?.confirm) {
          this.pending = false;
          return;
        }
        if (!this.canExecute || !this.canProcess) {
          this.pending = false;
          return;
        }
        this.systemService
          .runInlineCOB('LOAN_COB', { loanIds })
          .pipe(takeUntil(this.destroyed))
          .subscribe({
            next: () => {
              this.pending = false;
              this.notice = 'Processing request accepted. The list has been refreshed.';
              this.getLoansLocked(this.currentPage);
            },
            error: () => {
              this.pending = false;
              this.selected.clear();
              this.error =
                'The processing request could not be confirmed. Refresh and review the loan status before retrying.';
            },
          });
      });
  }
  ngOnDestroy(): void {
    this.destroyed.next();
    this.destroyed.complete();
  }
}
