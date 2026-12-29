import { formErrorMessage } from 'app/core/http/request-error-message';
import { Component, OnInit, OnDestroy, Inject, ChangeDetectionStrategy } from '@angular/core';
import { MatDialogRef, MAT_DIALOG_DATA } from '@angular/material/dialog';
import { UntypedFormGroup } from '@angular/forms';
import { Subject } from 'rxjs';
import { finalize, takeUntil, timeout } from 'rxjs/operators';

import { FormfieldBase } from './formfield/model/formfield-base';

import { FormGroupService } from './form-group.service';

const layoutGap = 2;

@Component({
  selector: 'mifosx-form-dialog',
  templateUrl: './form-dialog.component.html',
  styleUrls: ['./form-dialog.component.scss'],
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: false,
})
export class FormDialogComponent implements OnInit, OnDestroy {
  layout: {
    columns: number;
    columnWidth?: number;
    flex?: number;
    gap?: number;
    cancelButtonText?: string;
    addButtonText?: string;
  } = {
    columns: 1,
    columnWidth: 400,
    flex: 100,
    cancelButtonText: 'Cancel',
    addButtonText: 'Add',
  };

  form: UntypedFormGroup;
  formfields: FormfieldBase[];
  pristine: boolean;
  saving = false;
  uncertain = false;
  error = '';
  private destroyed$ = new Subject<void>();

  constructor(
    public dialogRef: MatDialogRef<FormDialogComponent>,
    @Inject(MAT_DIALOG_DATA) public data: any,
    private formGroupService: FormGroupService,
  ) {
    this.dialogRef.disableClose = data.disableClose !== undefined ? data.disableClose : true;
    this.formfields = (data.formfields || [])
      .filter(Boolean)
      .slice()
      .sort((formfieldA: FormfieldBase, formfieldB: FormfieldBase) => formfieldA.order - formfieldB.order);
    this.pristine = data.pristine !== undefined ? data.pristine : true;
    this.layout = { ...this.layout, ...data.layout };
    this.layout.gap = this.layout.columns > 1 ? layoutGap : 0;
    this.layout.flex = this.layout.flex / this.layout.columns - this.layout.gap;
  }

  ngOnInit() {
    this.dialogRef.addPanelClass?.('bancro-custom-form-dialog');
    this.dialogRef.updateSize(`min(${this.layout.columnWidth * this.layout.columns}px, calc(100vw - 32px))`);
    this.form = this.formGroupService.createFormGroup(this.formfields);
    if (!this.pristine) {
      this.form.markAsDirty();
    }
  }

  ngOnDestroy(): void {
    this.destroyed$.next();
    this.destroyed$.complete();
  }

  submit(): void {
    if (this.saving || this.uncertain) {
      return;
    }
    this.form.markAllAsTouched();
    if (!this.form.valid) {
      return;
    }
    if (!this.data.onSubmit) {
      this.dialogRef.close({ data: this.form });
      return;
    }
    this.saving = true;
    this.error = '';
    this.data
      .onSubmit(this.form.getRawValue())
      .pipe(
        timeout(30000),
        takeUntil(this.destroyed$),
        finalize(() => (this.saving = false)),
      )
      .subscribe({
        next: (result: any) => this.dialogRef.close({ data: this.form, result }),
        error: (error: any) => {
          this.uncertain = ![400, 401, 403, 404, 409, 422].includes(error?.status);
          const issues = error.error?.errors || [];
          this.error =
            formErrorMessage(error, this.data.title || 'Bancro / Edit details') + ' Your entries are retained.';
          issues.forEach((issue: any) => {
            const field = this.form.get(issue.parameterName);
            if (field) {
              field.setErrors({
                ...field.errors,
                server: formErrorMessage(
                  { ...error, error: { errors: [issue] } },
                  this.data.title || 'Bancro / Edit details',
                ),
              });
            }
          });
        },
      });
  }
}
