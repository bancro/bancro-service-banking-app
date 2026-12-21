import { Component, Inject, ChangeDetectionStrategy } from '@angular/core';
import { MAT_DIALOG_DATA, MatDialogRef } from '@angular/material/dialog';
import { columnTypeData } from '../column-type-data';
import { DataTableField, validField } from '../data-table-fields';
@Component({
  selector: 'mifosx-column-dialog',
  templateUrl: './column-dialog.component.html',
  styleUrls: ['./column-dialog.component.scss'],
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: false,
})
export class ColumnDialogComponent {
  columnTypeData = columnTypeData;
  draft: DataTableField;
  error = '';
  constructor(
    public dialogRef: MatDialogRef<ColumnDialogComponent>,
    @Inject(MAT_DIALOG_DATA) public data: any,
  ) {
    this.draft = data?.field
      ? { ...data.field }
      : { name: '', type: 'String', length: 100, mandatory: false, unique: false, indexed: false };
  }
  get existing(): boolean {
    return !!this.draft.originalName;
  }
  get valid(): boolean {
    return validField(this.draft, this.data?.names || [], this.data?.codes || []);
  }
  typeChanged(): void {
    this.draft.code = '';
    this.draft.length = this.draft.type === 'String' ? 100 : undefined;
  }
  submit(): void {
    if (!this.valid) {
      this.error = 'Use a unique field name, select its type and complete its required settings.';
      return;
    }
    this.dialogRef.close({ ...this.draft, name: this.draft.name.trim() });
  }
  cancel(): void {
    this.dialogRef.close();
  }
}
