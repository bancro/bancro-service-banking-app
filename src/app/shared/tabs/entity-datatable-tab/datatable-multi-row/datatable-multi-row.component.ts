import { SelectionModel } from '@angular/cdk/collections';
import {
  Component,
  Input,
  OnChanges,
  OnDestroy,
  OnInit,
  SimpleChanges,
  ViewChild,
  ChangeDetectionStrategy,
} from '@angular/core';
import { MatCheckboxChange } from '@angular/material/checkbox';
import { MatDialog } from '@angular/material/dialog';
import { MatTable } from '@angular/material/table';
import { ActivatedRoute } from '@angular/router';
import { forkJoin, Subject } from 'rxjs';
import { finalize, takeUntil } from 'rxjs/operators';
import { Datatables } from 'app/core/utils/datatables';
import { DateFormatPipe } from 'app/pipes/date-format.pipe';
import { DatetimeFormatPipe } from 'app/pipes/datetime-format.pipe';
import { DeleteDialogComponent } from 'app/shared/delete-dialog/delete-dialog.component';
import { FormDialogComponent } from 'app/shared/form-dialog/form-dialog.component';
import { SystemService } from 'app/system/system.service';

@Component({
  selector: 'mifosx-datatable-multi-row',
  templateUrl: './datatable-multi-row.component.html',
  styleUrls: ['./datatable-multi-row.component.scss'],
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: false,
})
export class DatatableMultiRowComponent implements OnInit, OnDestroy, OnChanges {
  SELECT_NAME_FIELD = '__bancro_selection';
  ACTION_NAME_FIELD = '__bancro_actions';
  @Input() dataObject: any;
  @Input() entityId: string;
  @Input() entityType: string;
  @Input() datatableName: string;
  datatableColumns: string[] = [];
  datatableData: any[] = [];
  showDeleteBotton = false;
  selection = new SelectionModel<any>(true, []);
  isSelected = false;
  isLoading = false;
  error = '';
  message = '';
  query = '';
  pageIndex = 0;
  pageSize = 10;
  @ViewChild('dataTable') dataTableRef: MatTable<Element>;
  private destroyed$ = new Subject<void>();
  constructor(
    private route: ActivatedRoute,
    private systemService: SystemService,
    private dialog: MatDialog,
    private datatables: Datatables,
    private dateFormat: DateFormatPipe,
    private dateTimeFormat: DatetimeFormatPipe,
  ) {}
  ngOnInit(): void {
    this.route.params
      .pipe(takeUntil(this.destroyed$))
      .subscribe((params) => (this.datatableName = params.datatableName || this.datatableName));
    this.setData();
  }
  ngOnDestroy(): void {
    this.destroyed$.next();
    this.destroyed$.complete();
    this.resetData();
  }
  ngOnChanges(changes: SimpleChanges): void {
    this.setData();
  }
  setData(): void {
    if (!this.dataObject?.columnHeaders) {
      return;
    }
    const names = this.datatables.filterSystemColumns(this.dataObject.columnHeaders).map((c) => c.columnName);
    this.SELECT_NAME_FIELD = '__bancro_selection';
    this.ACTION_NAME_FIELD = '__bancro_actions';
    while (names.includes(this.SELECT_NAME_FIELD)) {
      this.SELECT_NAME_FIELD += '_';
    }
    while (names.includes(this.ACTION_NAME_FIELD)) {
      this.ACTION_NAME_FIELD += '_';
    }
    this.datatableColumns = [this.SELECT_NAME_FIELD, ...names, this.ACTION_NAME_FIELD];
    this.datatableData = this.dataObject.data || [];
    this.pageIndex = 0;
    this.selection.clear();
    this.isSelected = false;
    if (this.dataTableRef) {
      this.dataTableRef.renderRows();
    }
  }
  resetData(): void {
    this.datatableColumns = [];
    this.datatableData = [];
    this.selection.clear();
  }
  getData(): void {
    this.isLoading = true;
    this.error = '';
    this.systemService
      .getEntityDatatable(this.entityId, this.datatableName)
      .pipe(
        takeUntil(this.destroyed$),
        finalize(() => (this.isLoading = false)),
      )
      .subscribe({
        next: (data) => {
          this.dataObject = data;
          this.setData();
        },
        error: () => (this.error = 'Entries could not be reloaded. Refresh this record to check their status.'),
      });
  }
  add(): void {
    this.openEditor();
  }
  edit(row: any): void {
    this.openEditor(row);
  }
  private rowId(row: any): string {
    const index = this.dataObject.columnHeaders.findIndex((c: any) => c.columnName.toLowerCase() === 'id');
    return String(row.row[index]);
  }
  private openEditor(row?: any): void {
    const columns = this.datatables.filterSystemColumns(this.dataObject.columnHeaders),
      payload: any = {};
    const fields = this.datatables.getFormfields(columns, [], payload);
    if (row) {
      fields.forEach((field, i) => (field.value = this.datatables.valueForForm(columns[i], row.row[columns[i].idx])));
    }
    const key = Array.from(crypto.getRandomValues(new Uint8Array(16)), (b) => b.toString(16).padStart(2, '0')).join('');
    this.dialog
      .open(FormDialogComponent, {
        data: {
          title: (row ? 'Edit entry - ' : 'Add entry - ') + this.datatableName,
          description:
            'Custom information attached to this ' +
            this.entityType.toLowerCase() +
            '. Your entries stay open if saving fails.',
          formfields: fields,
          layout: { columns: fields.length > 4 ? 2 : 1, addButtonText: 'Save entry' },
          onSubmit: (values: any) =>
            this.systemService.saveDataCollection(
              this.entityId,
              this.datatableName,
              this.datatables.serializeFormValues(columns, values, payload),
              !!row,
              key,
              row ? this.rowId(row) : undefined,
            ),
        },
      })
      .afterClosed()
      .pipe(takeUntil(this.destroyed$))
      .subscribe((response) => {
        if (response?.data) {
          this.message = 'Entry submitted. Bank approval applies where configured.';
          this.getData();
        }
      });
  }
  delete(): void {
    this.dialog
      .open(DeleteDialogComponent, { data: { deleteContext: 'all entries in ' + this.datatableName } })
      .afterClosed()
      .pipe(takeUntil(this.destroyed$))
      .subscribe((response) => {
        if (!response?.delete) {
          return;
        }
        this.isLoading = true;
        this.systemService
          .deleteDatatableContent(this.entityId, this.datatableName)
          .pipe(
            takeUntil(this.destroyed$),
            finalize(() => (this.isLoading = false)),
          )
          .subscribe({
            next: () => this.getData(),
            error: () => (this.error = 'Entries could not be deleted. Refresh the record to check their status.'),
          });
      });
  }
  deleteSelected(): void {
    const rows = [...this.selection.selected];
    if (!rows.length || this.isLoading) {
      return;
    }
    this.dialog
      .open(DeleteDialogComponent, {
        data: { deleteContext: 'the ' + rows.length + ' selected entries in ' + this.datatableName },
      })
      .afterClosed()
      .pipe(takeUntil(this.destroyed$))
      .subscribe((response) => {
        if (!response?.delete) {
          return;
        }
        this.isLoading = true;
        forkJoin(
          rows.map((row) =>
            this.systemService.deleteDatatableEntry(this.entityId, this.rowId(row), this.datatableName),
          ),
        )
          .pipe(
            takeUntil(this.destroyed$),
            finalize(() => (this.isLoading = false)),
          )
          .subscribe({
            next: () => this.getData(),
            error: () => {
              this.getData();
              this.message =
                'Some deletion requests failed. The table is being refreshed to show the remaining entries.';
            },
          });
      });
  }
  formatValue(data: any, name: string): any {
    const index = this.dataObject.columnHeaders.findIndex((column: any) => column.columnName === name);
    const header = this.dataObject.columnHeaders[index],
      value = data.row[index];
    if (value === null || value === undefined || value === '') {
      return 'Not provided';
    }
    if (header.columnDisplayType === 'DATE') {
      return this.dateFormat.transform(value);
    }
    if (header.columnDisplayType === 'DATETIME') {
      return this.dateTimeFormat.transform(value);
    }
    if (header.columnDisplayType === 'BOOLEAN') {
      return this.datatables.valueForForm(header, value) === true ? 'Yes' : 'No';
    }
    if (header.columnDisplayType === 'CODELOOKUP') {
      return header.columnValues?.find((v: any) => String(v.id) === String(value))?.value || value;
    }
    return value;
  }
  get filteredRows(): any[] {
    const query = this.query.trim().toLocaleLowerCase();
    return !query
      ? this.datatableData
      : this.datatableData.filter((row) =>
          this.datatableColumns
            .slice(1, -1)
            .some((name) => String(this.formatValue(row, name)).toLocaleLowerCase().includes(query)),
        );
  }
  get visibleRows(): any[] {
    return this.filteredRows.slice(this.pageIndex * this.pageSize, (this.pageIndex + 1) * this.pageSize);
  }
  filterRows(): void {
    this.pageIndex = 0;
    this.selection.clear();
    this.isSelected = false;
  }
  changePage(event: { pageIndex: number; pageSize: number }): void {
    this.pageIndex = event.pageIndex;
    this.pageSize = event.pageSize;
    this.selection.clear();
    this.isSelected = false;
  }
  isAllSelected(): boolean {
    return this.visibleRows.length > 0 && this.visibleRows.every((row) => this.selection.isSelected(row));
  }
  isAnySelected(): boolean {
    return this.selection.selected.length > 0;
  }
  masterToggle(change: MatCheckboxChange): void {
    if (change.checked) {
      this.visibleRows.forEach((row) => this.selection.select(row));
    } else {
      this.selection.clear();
    }
    this.isSelected = this.isAnySelected();
  }
  itemToggle(row: any): void {
    this.selection.toggle(row);
    this.isSelected = this.isAnySelected();
  }
  checkboxLabel(row?: any): string {
    return row
      ? 'Select entry ' + this.rowId(row)
      : this.isAllSelected()
      ? 'Deselect all entries'
      : 'Select all entries';
  }
  isToDelete(row: any): string {
    return this.selection.isSelected(row) ? 'tobe-deleted' : '';
  }
  getInputName(name: string): string {
    return this.datatables.getName(name);
  }
}
