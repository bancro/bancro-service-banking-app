import { Subject, EMPTY } from 'rxjs';
import { takeUntil, switchMap, catchError, finalize, timeout } from 'rxjs/operators';
/** Angular Imports */
import { Component, OnInit, OnDestroy, ViewChild, ChangeDetectionStrategy } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { MatPaginator } from '@angular/material/paginator';
import { MatSort } from '@angular/material/sort';
import { MatTableDataSource, MatTable } from '@angular/material/table';
import { UntypedFormGroup, UntypedFormBuilder, Validators } from '@angular/forms';

/** Custom Imports */
import { OrganizationService } from '../../organization.service';
import { BulkImports } from './bulk-imports';

/**
 * View Bulk Imports Component
 */
@Component({
  selector: 'mifosx-view-bulk-import',
  templateUrl: './view-bulk-import.component.html',
  styleUrls: ['./view-bulk-import.component.scss'],
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: false,
})
export class ViewBulkImportComponent implements OnInit, OnDestroy {
  get transactionKind(): string {
    return (
      (
        {
          loantransactions: 'loans',
          savingstransactions: 'savings',
          fixeddeposittransactions: 'fixed',
          recurringdepositstransactions: 'recurring',
        } as any
      )[this.bulkImport.entityType] || ''
    );
  }

  /**
   * fetches offices and imports data from resolve
   * @param {ActivatedRoute} route ActivatedRoute
   * @param {FormBuilder} formBuilder FormBuilder
   * @param {OrganizationService} organizationService OrganizationService
   */
  constructor(
    private route: ActivatedRoute,
    private formBuilder: UntypedFormBuilder,
    private organizationService: OrganizationService,
  ) {
    this.bulkImport.name = this.route.snapshot.params['import-name'];
    this.route.data.pipe(takeUntil(this.destroyed)).subscribe((data: any) => {
      this.officeData = data.offices;
      this.importsData = data.imports;
    });
  }
  impact = '';
  busy = false;
  refreshing = false;
  historyQuery = '';
  error = '';
  success = '';
  private readonly destroyed = new Subject<void>();

  /** offices Data */
  officeData: any;
  /** staff Data */
  staffData: any;
  /** Entity Template */
  template: File;
  /** imports Data */
  importsData: any;
  /** bulk-import form. */
  bulkImportForm: UntypedFormGroup;
  /** array of deined bulk-imports */
  bulkImportsArray = BulkImports;
  /** bulk-import which user navigated to */
  bulkImport: any = {};
  /** Data source for imports table. */
  dataSource = new MatTableDataSource();
  /** Columns to be displayed in imports table. */
  displayedColumns: string[] = ['name', 'completed', 'totalRecords', 'successCount', 'failureCount', 'download'];

  /** Paginator for imports table. */
  @ViewChild(MatPaginator, { static: true }) paginator: MatPaginator;
  /** Sorter for imports table. */
  @ViewChild(MatSort, { static: true }) sort: MatSort;
  /** Imports table reference */
  @ViewChild('importsTable', { static: true }) importsTableRef: MatTable<Element>;
  changeImpact(value: string): void {
    this.impact = value;
    this.template = null;
    this.error = '';
    this.success = '';
  }

  /**
   * Gets bulk import's properties.
   */
  ngOnInit() {
    this.bulkImport = this.bulkImportsArray.find((entry) => entry.name === this.bulkImport.name);
    this.createBulkImportForm();
    this.buildDependencies();
    this.setImports();
  }

  /**
   * Creates the bulk import form.
   */
  createBulkImportForm() {
    this.bulkImportForm = this.formBuilder.group({
      officeId: [''],
      staffId: [''],
      legalForm: [
        this.route.snapshot.queryParamMap.get('legalForm') || '',
        this.bulkImport.name === 'Clients' ? Validators.required : [],
      ],
    });
  }

  /**
   * Subscribe to value changes and fetches select options accordingly.
   */
  buildDependencies() {
    this.bulkImportForm
      .get('officeId')
      .valueChanges.pipe(
        takeUntil(this.destroyed),
        switchMap((value: any) => {
          this.bulkImportForm.get('staffId').setValue('');
          this.staffData = [];
          if (this.bulkImport.formFields < 2 || !value) {
            return EMPTY;
          }
          return this.organizationService.getStaff(value).pipe(
            timeout(30000),
            catchError(() => {
              this.error = 'Staff options could not be loaded. Choose the office again to retry.';
              return EMPTY;
            }),
          );
        }),
      )
      .subscribe((data: any) => (this.staffData = data));
  }

  /**
   * Initializes the data source, paginator and sorter for imports table.
   */
  setImports() {
    this.dataSource = new MatTableDataSource(this.importsData);
    this.dataSource.filterPredicate = (entry: any, query: string) => {
      const status = entry.completed ? (entry.failureCount ? 'with errors' : 'processing complete') : 'processing';
      return `${entry.name || ''} ${status}`.toLowerCase().includes(query);
    };
    this.dataSource.filter = this.historyQuery.trim().toLowerCase();
    this.dataSource.paginator = this.paginator;
    this.dataSource.sort = this.sort;
  }

  filterHistory(value: string): void {
    this.historyQuery = value;
    this.dataSource.filter = value.trim().toLowerCase();
    this.paginator?.firstPage();
  }

  /**
   * Gets bulk import's downloadable template from API.
   */
  downloadTemplate() {
    if (this.busy || !this.ready()) {
      return;
    }
    this.busy = true;
    this.error = '';
    const officeId = this.bulkImportForm.get('officeId').value;
    const staffId = this.bulkImportForm.get('staffId').value;
    this.organizationService
      .getImportTemplate(this.bulkImport.urlSuffix, officeId, staffId, this.legalFormType())
      .pipe(
        timeout(60000),
        takeUntil(this.destroyed),
        finalize(() => (this.busy = false)),
      )
      .subscribe({
        next: (res: any) =>
          this.download(res, `Bancro_${this.bulkImport.name}_${this.bulkImportForm.value.legalForm || 'Template'}.xls`),
        error: () => (this.error = 'The template could not be downloaded. Check the selected options and retry.'),
      });
  }

  /**
   * Sets file form control value.
   * @param {any} $event file change event.
   */
  onFileSelect($event: any) {
    if (this.busy) {
      return;
    }
    this.template = $event.target.files?.[0];
    this.error = '';
    this.success = '';
    if (
      this.template &&
      (!/\.(xls|xlsx)$/i.test(this.template.name) || !this.template.size || this.template.size > 5 * 1024 * 1024)
    ) {
      this.template = null;
      this.error = 'Choose a completed XLS or XLSX template no larger than 5 MB.';
    }
  }

  allowDrop(event: DragEvent): void {
    event.preventDefault();
  }
  onFileDrop(event: DragEvent): void {
    event.preventDefault();
    if (!this.busy && event.dataTransfer?.files.length) {
      this.onFileSelect({ target: { files: event.dataTransfer.files } });
    }
  }
  removeFile(): void {
    if (!this.busy) {
      this.template = null;
      this.error = '';
      this.success = '';
    }
  }

  /**
   * Upload excel file containing bulk import data.
   */
  uploadTemplate() {
    if (this.busy || !this.template || !this.ready()) {
      return;
    }
    this.busy = true;
    this.error = '';
    this.success = '';
    this.organizationService
      .uploadImportDocument(this.template, this.bulkImport.urlSuffix, this.legalFormType())
      .pipe(
        timeout(120000),
        takeUntil(this.destroyed),
        finalize(() => (this.busy = false)),
      )
      .subscribe({
        next: () => {
          this.success =
            'File received for processing. Refresh the results below to see successful rows and download any corrections.';
          this.template = null;
          this.refreshDocuments();
        },
        error: () =>
          (this.error =
            'The upload could not be confirmed. Your file is still selected. Check the results before retrying after a timeout.'),
      });
  }

  /**
   * Reloads imports data table.
   */
  refreshDocuments() {
    if (this.refreshing) {
      return;
    }
    this.refreshing = true;
    this.organizationService
      .getImports(this.bulkImport.entityType)
      .pipe(
        timeout(30000),
        takeUntil(this.destroyed),
        finalize(() => (this.refreshing = false)),
      )
      .subscribe({
        next: (data: any) => {
          this.importsData = data;
          this.setImports();
        },
        error: () => (this.error = 'Processing results could not be refreshed. Please retry.'),
      });
  }

  /**
   * Download import document.
   * @param {string} name Import Name
   * @param {any} id ImportID
   */
  downloadDocument(name: string, id: any) {
    this.organizationService
      .getImportDocument(id)
      .pipe(timeout(60000), takeUntil(this.destroyed))
      .subscribe({
        next: (res: any) => this.download(res, name),
        error: () => (this.error = 'The result file could not be downloaded. Please retry.'),
      });
  }

  private legalFormType(): string {
    if (this.bulkImport.name !== 'Clients') {
      return '';
    }
    return this.bulkImportForm.value.legalForm === 'Entity' ? 'CLIENTS_ENTITY' : 'CLIENTS_PERSON';
  }
  private ready(): boolean {
    if (this.transactionKind && this.impact !== 'POST') {
      this.error = 'Choose Post transactions to use the balance-affecting workbook.';
      return false;
    }
    this.bulkImportForm.markAllAsTouched();
    if (this.bulkImportForm.invalid) {
      this.error = 'Choose Person or Entity before downloading or uploading a customer template.';
      return false;
    }
    return true;
  }
  private download(response: any, name: string): void {
    const blob = new Blob([response.body], {
      type: response.headers.get('Content-Type') || 'application/octet-stream',
    });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = name;
    link.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }
  ngOnDestroy(): void {
    this.destroyed.next();
    this.destroyed.complete();
  }
}
