import { Component, Inject, OnDestroy, OnInit, ChangeDetectionStrategy } from '@angular/core';
import { MatDialogRef, MAT_DIALOG_DATA } from '@angular/material/dialog';
import { UntypedFormBuilder, UntypedFormGroup, Validators } from '@angular/forms';
import { confirmPasswordValidator } from 'app/login/reset-password/confirm-password.validator';
@Component({
  selector: 'mifosx-change-password-dialog',
  templateUrl: './change-password-dialog.component.html',
  styleUrls: ['./change-password-dialog.component.scss'],
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: false,
})
export class ChangePasswordDialogComponent implements OnInit, OnDestroy {
  changePasswordForm: UntypedFormGroup;
  constructor(
    public dialogRef: MatDialogRef<ChangePasswordDialogComponent>,
    @Inject(MAT_DIALOG_DATA) public data: any,
    private formBuilder: UntypedFormBuilder,
  ) {}
  ngOnInit() {
    this.changePasswordForm = this.formBuilder.group(
      { password: ['', Validators.required], repeatPassword: ['', Validators.required] },
      { validators: confirmPasswordValidator },
    );
  }
  confirm() {
    this.changePasswordForm.markAllAsTouched();
    if (this.changePasswordForm.invalid) {
      return;
    }
    const value = { ...this.changePasswordForm.value };
    this.changePasswordForm.reset();
    this.dialogRef.close(value);
  }
  cancel() {
    this.changePasswordForm.reset();
    this.dialogRef.close();
  }
  ngOnDestroy() {
    this.changePasswordForm?.reset();
  }
}
