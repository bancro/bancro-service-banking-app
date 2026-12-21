import { Component, OnInit, OnDestroy, ChangeDetectionStrategy } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { MatDialog, MatDialogRef } from '@angular/material/dialog';
import { Subject } from 'rxjs';
import { finalize, takeUntil, timeout } from 'rxjs/operators';
import { AuthenticationService } from 'app/core/authentication/authentication.service';
import { UsersService } from '../users.service';
import { DeleteDialogComponent } from 'app/shared/delete-dialog/delete-dialog.component';
import { ChangePasswordDialogComponent } from 'app/shared/change-password-dialog/change-password-dialog.component';
@Component({
  selector: 'mifosx-view-user',
  templateUrl: './view-user.component.html',
  styleUrls: ['./view-user.component.scss'],
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: false,
})
export class ViewUserComponent implements OnInit, OnDestroy {
  userData: any = {};
  pending = false;
  error = '';
  notice = '';
  private activeDialog: MatDialogRef<any>;
  private destroyed = new Subject<void>();
  constructor(
    private usersService: UsersService,
    private route: ActivatedRoute,
    private router: Router,
    private dialog: MatDialog,
    private auth: AuthenticationService,
  ) {
    route.data.pipe(takeUntil(this.destroyed)).subscribe((data) => (this.userData = data.user || {}));
  }
  ngOnInit() {}
  can(action: string): boolean {
    const permissions = this.auth.getCredentials()?.permissions || [];
    return permissions.includes('ALL_FUNCTIONS') || permissions.includes(action + '_USER');
  }
  delete() {
    if (!this.can('DELETE') || this.pending || this.activeDialog) {
      return;
    }
    this.activeDialog = this.dialog.open(DeleteDialogComponent, {
      data: { deleteContext: 'user ' + this.userData.username },
      maxWidth: 'calc(100vw - 32px)',
    });
    this.activeDialog
      .afterClosed()
      .pipe(takeUntil(this.destroyed))
      .subscribe((response) => {
        this.activeDialog = null;
        if (!response?.delete) {
          return;
        }
        this.pending = true;
        this.error = '';
        this.usersService
          .deleteUser(this.userData.id)
          .pipe(
            timeout(30000),
            takeUntil(this.destroyed),
            finalize(() => (this.pending = false)),
          )
          .subscribe({
            next: (result) => {
              if (!result?.resourceId) {
                this.notice = 'Deletion submitted for approval. Refresh to check the saved user.';
                return;
              }
              this.router.navigate(['/appusers']);
            },
            error: () => (this.error = 'Deletion was not confirmed. Refresh the user before retrying.'),
          });
      });
  }
  changeUserPassword() {
    if (!this.can('UPDATE') || this.pending || this.activeDialog) {
      return;
    }
    this.activeDialog = this.dialog.open(ChangePasswordDialogComponent, {
      width: '540px',
      maxWidth: 'calc(100vw - 32px)',
      panelClass: 'bancro-form-dialog',
      ariaLabelledBy: 'password-title',
    });
    this.activeDialog
      .afterClosed()
      .pipe(takeUntil(this.destroyed))
      .subscribe((response) => {
        this.activeDialog = null;
        if (!response?.password || response.password !== response.repeatPassword) {
          return;
        }
        this.pending = true;
        this.error = '';
        this.usersService
          .changePassword(this.userData.id, { password: response.password, repeatPassword: response.repeatPassword })
          .pipe(
            timeout(30000),
            takeUntil(this.destroyed),
            finalize(() => (this.pending = false)),
          )
          .subscribe({
            next: (result: any) =>
              (this.notice = result?.resourceId ? 'Password updated.' : 'Password update submitted for approval.'),
            error: () =>
              (this.error =
                'Password change was not confirmed. Check the organisation’s password policy and refresh before retrying.'),
          });
      });
  }
  ngOnDestroy() {
    this.destroyed.next();
    this.destroyed.complete();
    this.activeDialog?.close();
  }
}
