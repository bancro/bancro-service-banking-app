import { Component, OnDestroy, OnInit, ChangeDetectionStrategy } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { UntypedFormBuilder, UntypedFormGroup, Validators } from '@angular/forms';
import { Subject, Subscription } from 'rxjs';
import { finalize, takeUntil, timeout } from 'rxjs/operators';
import { AuthenticationService } from 'app/core/authentication/authentication.service';
import { UsersService } from '../users.service';

@Component({
  selector: 'mifosx-edit-user',
  templateUrl: './edit-user.component.html',
  styleUrls: ['./edit-user.component.scss'],
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: false,
})
export class EditUserComponent implements OnInit, OnDestroy {
  userData: any = {};
  officesData: any[] = [];
  staffData: any[] = [];
  rolesData: any[] = [];
  editUserForm: UntypedFormGroup;
  pending = false;
  staffLoading = false;
  staffError = '';
  error = '';
  notice = '';
  private destroyed = new Subject<void>();
  private staffRequest: Subscription;
  private saveRequest: Subscription;
  constructor(
    private formBuilder: UntypedFormBuilder,
    private usersService: UsersService,
    private route: ActivatedRoute,
    private router: Router,
    private auth: AuthenticationService,
  ) {
    route.data.pipe(takeUntil(this.destroyed)).subscribe((data) => {
      this.saveRequest?.unsubscribe();
      this.pending = false;
      this.error = '';
      this.notice = '';
      this.userData = data.user || {};
      this.officesData = data.usersTemplate?.allowedOffices || [];
      const roles = [...(data.usersTemplate?.availableRoles || []), ...(this.userData.selectedRoles || [])];
      this.rolesData = roles.filter((role, index) => roles.findIndex((item) => item.id === role.id) === index);
      if (this.editUserForm) {
        this.ngOnInit();
      }
    });
  }
  canEdit(): boolean {
    const permissions = this.auth.getCredentials()?.permissions || [];
    return permissions.includes('ALL_FUNCTIONS') || permissions.includes('UPDATE_USER');
  }
  ngOnInit() {
    this.editUserForm = this.formBuilder.group({
      username: [this.userData.username, [Validators.required, Validators.pattern(/\S/), Validators.maxLength(100)]],
      firstname: [this.userData.firstname, [Validators.required, Validators.pattern(/\S/), Validators.maxLength(100)]],
      lastname: [this.userData.lastname, [Validators.required, Validators.pattern(/\S/), Validators.maxLength(100)]],
      email: [this.userData.email || '', [Validators.email, Validators.maxLength(100)]],
      officeId: [this.userData.officeId, Validators.required],
      staffId: [this.userData.staff?.id || null],
      passwordNeverExpires: [!!this.userData.passwordNeverExpires],
      roles: [(this.userData.selectedRoles || []).map((role: any) => role.id), Validators.required],
    });
    if (this.userData.officeId) {
      this.officeChanged(this.userData.officeId, false);
    }
  }
  officeChanged(officeId: number, clear: boolean = true) {
    this.staffRequest?.unsubscribe();
    this.staffData = [];
    this.staffError = '';
    this.staffLoading = false;
    if (clear) {
      this.editUserForm.get('staffId').setValue(null);
      this.editUserForm.get('staffId').markAsDirty();
    }
    if (!officeId) {
      return;
    }
    this.staffLoading = true;
    this.staffRequest = this.usersService
      .getStaff(officeId)
      .pipe(
        timeout(15000),
        takeUntil(this.destroyed),
        finalize(() => (this.staffLoading = false)),
      )
      .subscribe({
        next: (staff) => {
          this.staffData = staff || [];
          if (!clear && this.userData.staff && !this.staffData.some((item) => item.id === this.userData.staff.id)) {
            this.staffData = [this.userData.staff, ...this.staffData];
          }
        },
        error: () => (this.staffError = 'Staff could not be loaded. Retry before saving.'),
      });
  }
  toggleRole(id: number, selected: boolean) {
    const control = this.editUserForm.get('roles');
    control.setValue(
      selected ? Array.from(new Set([...control.value, id])) : control.value.filter((value: number) => value !== id),
    );
    control.markAsDirty();
  }
  invalid(name: string): boolean {
    const field = this.editUserForm.get(name);
    return field.touched && field.invalid;
  }
  submit() {
    if (!this.canEdit() || this.pending || this.notice || this.staffLoading || this.staffError) {
      return;
    }
    this.editUserForm.markAllAsTouched();
    if (this.editUserForm.invalid || !this.editUserForm.dirty) {
      return;
    }
    const changes: any = {};
    Object.keys(this.editUserForm.controls).forEach((key) => {
      const control = this.editUserForm.get(key);
      if (control.dirty) {
        changes[key] = control.value;
      }
    });
    this.pending = true;
    this.error = '';
    const userId = this.userData.id;
    this.saveRequest = this.usersService
      .editUser(userId, changes)
      .pipe(
        timeout(30000),
        takeUntil(this.destroyed),
        finalize(() => (this.pending = false)),
      )
      .subscribe({
        next: (response) => {
          if (!response?.resourceId) {
            this.notice = 'Changes submitted for approval. The saved user remains unchanged until approved.';
            return;
          }
          this.router.navigate(['/appusers', userId]);
        },
        error: () =>
          (this.error = 'The update was not confirmed. Review the details and refresh the saved user before retrying.'),
      });
  }
  ngOnDestroy() {
    this.staffRequest?.unsubscribe();
    this.saveRequest?.unsubscribe();
    this.destroyed.next();
    this.destroyed.complete();
  }
}
