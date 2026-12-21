import { Component, OnInit, OnDestroy, Inject, ChangeDetectionStrategy } from '@angular/core';
import { MatDialogRef, MAT_DIALOG_DATA } from '@angular/material/dialog';
import { UntypedFormBuilder, UntypedFormGroup } from '@angular/forms';
import { Subject } from 'rxjs';
import { takeUntil } from 'rxjs/operators';
@Component({
  selector: 'mifosx-add-event-dialog',
  templateUrl: './add-event-dialog.component.html',
  styleUrls: ['./add-event-dialog.component.scss'],
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: false,
})
export class AddEventDialogComponent implements OnInit, OnDestroy {
  eventForm: UntypedFormGroup;
  entityData: any[] = [];
  actionData: string[] = [];
  private destroyed = new Subject<void>();
  constructor(
    public dialogRef: MatDialogRef<AddEventDialogComponent>,
    public formBuilder: UntypedFormBuilder,
    @Inject(MAT_DIALOG_DATA) public data: any,
  ) {}
  ngOnInit(): void {
    this.eventForm = this.formBuilder.group({ grouping: [''], entity: [''], action: [''] });
    this.eventForm
      .get('grouping')
      .valueChanges.pipe(takeUntil(this.destroyed))
      .subscribe((name) => {
        this.entityData = (this.data.groupings || []).find((g: any) => g.name === name)?.entities || [];
        this.actionData = [];
        this.eventForm.patchValue({ entity: '', action: '' }, { emitEvent: false });
      });
    this.eventForm
      .get('entity')
      .valueChanges.pipe(takeUntil(this.destroyed))
      .subscribe((name) => {
        this.actionData = this.entityData.find((e) => e.name === name)?.actions || [];
        this.eventForm.patchValue({ action: '' }, { emitEvent: false });
      });
  }
  get valid(): boolean {
    const v = this.eventForm?.value;
    return (
      !!v &&
      (this.data.groupings || []).some((g: any) => g.name === v.grouping) &&
      this.entityData.some((e) => e.name === v.entity) &&
      this.actionData.includes(v.action)
    );
  }
  submit(): void {
    if (this.valid) {
      this.dialogRef.close({ ...this.eventForm.value });
    }
  }
  cancel(): void {
    this.dialogRef.close();
  }
  ngOnDestroy(): void {
    this.destroyed.next();
    this.destroyed.complete();
  }
}
