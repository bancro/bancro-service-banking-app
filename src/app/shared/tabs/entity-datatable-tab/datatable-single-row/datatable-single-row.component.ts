import { Component, Input, OnChanges, OnDestroy, OnInit, ChangeDetectionStrategy } from '@angular/core';
import { MatDialog } from '@angular/material/dialog';
import { ActivatedRoute } from '@angular/router';
import { Subject } from 'rxjs';
import { finalize, takeUntil } from 'rxjs/operators';
import { Datatables } from 'app/core/utils/datatables';
import { DeleteDialogComponent } from 'app/shared/delete-dialog/delete-dialog.component';
import { FormDialogComponent } from 'app/shared/form-dialog/form-dialog.component';
import { SystemService } from 'app/system/system.service';

@Component({
  selector: 'mifosx-datatable-single-row',
  templateUrl: './datatable-single-row.component.html',
  styleUrls: ['./datatable-single-row.component.scss'],
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: false,
})
export class DatatableSingleRowComponent implements OnInit, OnDestroy, OnChanges {
  @Input() dataObject: any;
  @Input() entityId: string;
  @Input() entityType: string;
  @Input() datatableName: string;
  displayColumns: any[] = [];
  isLoading = false;
  error = '';
  message = '';
  private destroyed$ = new Subject<void>();
  constructor(
    private route: ActivatedRoute,
    private dialog: MatDialog,
    private datatables: Datatables,
    private systemService: SystemService,
  ) {}
  ngOnInit(): void {
    this.route.params
      .pipe(takeUntil(this.destroyed$))
      .subscribe((params) => (this.datatableName = params.datatableName || this.datatableName));
  }
  ngOnChanges(): void {
    this.message = '';
    this.displayColumns = this.datatables.filterSystemColumns(this.dataObject?.columnHeaders || []);
  }
  ngOnDestroy(): void {
    this.destroyed$.next();
    this.destroyed$.complete();
  }
  private refresh(): void {
    this.isLoading = true;
    this.systemService
      .getEntityDatatable(this.entityId, this.datatableName)
      .pipe(
        takeUntil(this.destroyed$),
        finalize(() => (this.isLoading = false)),
      )
      .subscribe({
        next: (data) => {
          this.dataObject = data;
          this.displayColumns = this.datatables.filterSystemColumns(this.dataObject?.columnHeaders || []);
        },
        error: () => (this.error = 'The saved form could not be reloaded. Refresh this record to check its status.'),
      });
  }
  add(): void {
    this.openEditor(false);
  }
  edit(): void {
    this.openEditor(true);
  }
  private openEditor(editing: boolean): void {
    const columns = this.datatables.filterSystemColumns(this.dataObject.columnHeaders),
      payload: any = {};
    const fields = this.datatables.getFormfields(columns, [], payload);
    if (editing) {
      fields.forEach(
        (field, i) =>
          this.datatables.setExistingValue(field, columns[i], this.dataObject.data[0].row[columns[i].idx]),
      );
    }
    const retryKey = Array.from(crypto.getRandomValues(new Uint8Array(16)), (b) =>
      b.toString(16).padStart(2, '0'),
    ).join('');
    this.dialog
      .open(FormDialogComponent, {
        data: {
          title: (editing ? 'Edit ' : 'Complete ') + this.datatableName,
          description:
            'Custom information attached to this ' +
            this.entityType.toLowerCase() +
            '. Required fields are marked. Your entries stay open if saving fails.',
          formfields: fields,
          layout: { columns: fields.length > 4 ? 2 : 1, addButtonText: 'Save details' },
          onSubmit: (values: any) =>
            this.systemService.saveDataCollection(
              this.entityId,
              this.datatableName,
              this.datatables.serializeFormValues(columns, values, payload),
              editing,
              retryKey,
            ),
        },
      })
      .afterClosed()
      .pipe(takeUntil(this.destroyed$))
      .subscribe((response) => {
        if (response?.data) {
          this.message = 'Details submitted. Bank approval applies where configured.';
          this.refresh();
        }
      });
  }
  delete(): void {
    this.dialog
      .open(DeleteDialogComponent, { data: { deleteContext: 'the contents of ' + this.datatableName } })
      .afterClosed()
      .pipe(takeUntil(this.destroyed$))
      .subscribe((response) => {
        if (!response?.delete) {
          return;
        }
        this.isLoading = true;
        this.error = '';
        this.systemService
          .deleteDatatableContent(this.entityId, this.datatableName)
          .pipe(
            takeUntil(this.destroyed$),
            finalize(() => (this.isLoading = false)),
          )
          .subscribe({
            next: () => {
              this.message = '';
              this.refresh();
            },
            error: () => (this.error = 'The form could not be deleted. Your saved details have been kept.'),
          });
      });
  }
  setAttributeClass(name: string): string {
    return this.datatables.isSystemColumn(name) ? 'system-defined' : 'table-data';
  }
  getInputName(name: string): string {
    return this.datatables.getName(name);
  }
  isValidUrl(url: string): boolean {
    return this.datatables.isValidUrl(url);
  }
  openSite(url: string): void {
    if (this.isValidUrl(url)) {
      window.open(url, '_blank', 'noopener,noreferrer');
    }
  }
  displayValue(column: any): any {
    const value = this.dataObject.data[0].row[column.idx];
    if (value === null || value === undefined || value === '') {
      return 'Not provided';
    }
    if (column.columnDisplayType === 'BOOLEAN') {
      return this.datatables.valueForForm(column, value) === true ? 'Yes' : 'No';
    }
    if (column.columnDisplayType === 'CODELOOKUP') {
      return column.columnValues?.find((v: any) => String(v.id) === String(value))?.value || value;
    }
    return value;
  }
}
