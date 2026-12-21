import { Component, OnDestroy, ChangeDetectionStrategy } from '@angular/core';
import { MatDialog, MatDialogRef } from '@angular/material/dialog';
import { Router } from '@angular/router';
import { Subject } from 'rxjs';
import { finalize, takeUntil, timeout } from 'rxjs/operators';
import { AuthenticationService } from 'app/core/authentication/authentication.service';
import { ChangePasswordDialogComponent } from 'app/shared/change-password-dialog/change-password-dialog.component';
import { UserService } from 'app/self-service/users/user.service';
import { SettingsService } from 'app/settings/settings.service';

@Component({
  selector: 'mifosx-profile',
  templateUrl: './profile.component.html',
  styleUrls: ['./profile.component.scss'],
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: false,
})
export class ProfileComponent implements OnDestroy {
  profileData: any;
  roles: any[] = [];
  pending = false;
  error = '';
  notice = '';
  private destroyed = new Subject<void>();
  private activeDialog: MatDialogRef<any>;
  constructor(
    private authenticationService: AuthenticationService,
    private settingsService: SettingsService,
    private userService: UserService,
    private router: Router,
    public dialog: MatDialog,
  ) {
    this.profileData = authenticationService.getCredentials() || {};
    this.roles = Array.isArray(this.profileData.roles) ? this.profileData.roles : [];
  }
  get canViewRoles(): boolean {
    const permissions = this.profileData.permissions || [];
    return (
      permissions.includes('ALL_FUNCTIONS') ||
      permissions.includes('ALL_FUNCTIONS_READ') ||
      permissions.includes('READ_ROLE')
    );
  }
  get language(): string {
    return this.settingsService.language?.name || 'Not set';
  }
  get tenantIdentifier(): string {
    return this.settingsService.tenantIdentifier || 'default';
  }
  changeUserPassword(): void {
    if (!this.profileData.userId || this.pending || this.activeDialog) {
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
        this.notice = '';
        this.userService
          .changePassword(this.profileData.userId, {
            password: response.password,
            repeatPassword: response.repeatPassword,
          })
          .pipe(
            timeout(30000),
            takeUntil(this.destroyed),
            finalize(() => (this.pending = false)),
          )
          .subscribe({
            next: (result: any) => {
              if (!result?.resourceId) {
                this.notice =
                  'Password update submitted for approval. Your current sign-in remains unchanged until approval.';
                return;
              }
              this.authenticationService
                .logout()
                .pipe(takeUntil(this.destroyed))
                .subscribe(() => this.router.navigate(['/login']));
            },
            error: () =>
              (this.error =
                'Password change was not confirmed. Check your organisation’s password policy before retrying. If the request timed out, sign in again to verify which password is active.'),
          });
      });
  }
  ngOnDestroy(): void {
    this.destroyed.next();
    this.destroyed.complete();
    this.activeDialog?.close();
  }
}
