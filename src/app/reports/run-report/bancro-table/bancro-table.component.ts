import { Component, Input, OnChanges, OnDestroy, ChangeDetectionStrategy } from '@angular/core';
import { PageEvent } from '@angular/material/paginator';
import { DecimalPipe } from '@angular/common';
import { Subscription } from 'rxjs';
import { timeout } from 'rxjs/operators';
import { displayReportColumn } from './report-column-labels';
import { ReportsService } from '../../reports.service';

@Component({
  selector: 'mifosx-bancro-report-table',
  providers: [DecimalPipe],
  templateUrl: './bancro-table.component.html',
  styleUrls: ['./bancro-table.component.scss'],
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: false,
})
export class BancroReportTableComponent implements OnChanges, OnDestroy {
  @Input() dataObject: any;
  displayedColumns: string[] = [];
  dataSource: any[] = [];
  columnTypes: string[] = [];
  hideOutput = true;
  notExistsReportData = false;
  toBeExportedToRepo = false;
  totalRows = 0;
  pageIndex = 0;
  pageSize = 100;
  errorMessage = '';
  exportError = '';
  exporting = false;
  private request: Subscription;
  private exportRequest: Subscription;

  constructor(
    private reportsService: ReportsService,
    private decimalPipe: DecimalPipe,
  ) {}

  ngOnChanges() {
    this.exportRequest?.unsubscribe();
    this.exporting = false;
    this.exportError = '';
    this.pageIndex = 0;
    this.getRunReportData();
  }

  ngOnDestroy() {
    this.request?.unsubscribe();
    this.exportRequest?.unsubscribe();
  }

  getRunReportData() {
    this.request?.unsubscribe();
    this.hideOutput = true;
    this.errorMessage = '';
    this.toBeExportedToRepo = !!this.dataObject.formData.exportS3;
    const request = this.toBeExportedToRepo
      ? this.reportsService.getRunReportData(this.dataObject.report.name, this.dataObject.formData)
      : this.reportsService.getPagedReportData(
          this.dataObject.report.name,
          this.dataObject.formData,
          this.pageIndex * this.pageSize,
          this.pageSize,
        );
    this.request = request.pipe(timeout(15000)).subscribe({
      next: (res: any) => {
        if (!this.toBeExportedToRepo) {
          this.dataSource = res.data;
          this.totalRows = res.totalFilteredRecords;
          this.notExistsReportData = this.totalRows === 0;
          this.columnTypes = res.columnHeaders.map((header: any) => header.columnDisplayType);
          this.displayedColumns = res.columnHeaders.map((header: any) =>
            displayReportColumn(header.columnName, this.dataObject.report.name),
          );
        }
        this.hideOutput = false;
      },
      error: (error) => {
        this.hideOutput = false;
        this.dataSource = [];
        this.totalRows = 0;
        this.errorMessage =
          error?.name === 'TimeoutError'
            ? 'The report took too long. Narrow the filters and try again.'
            : 'Unable to load the report. Check the parameters and try again.';
      },
    });
  }

  changePage(event: PageEvent) {
    this.pageIndex = event.pageIndex;
    this.pageSize = event.pageSize;
    this.getRunReportData();
  }

  exportFile(format: 'csv' | 'pdf') {
    if (this.exporting) {
      return;
    }
    this.exporting = true;
    this.exportError = '';
    this.exportRequest = this.reportsService
      .exportReport(this.dataObject.report.name, this.dataObject.formData, format)
      .pipe(timeout(120000))
      .subscribe({
        next: (blob: Blob) => {
          const url = URL.createObjectURL(blob);
          const link = document.createElement('a');
          link.href = url;
          link.download = `${this.dataObject.report.name.replace(/[^a-zA-Z0-9._-]/g, '_')}.${format}`;
          document.body.appendChild(link);
          link.click();
          link.remove();
          setTimeout(() => URL.revokeObjectURL(url), 1000);
          this.exporting = false;
        },
        error: (error) => {
          this.exporting = false;
          this.exportError =
            error?.name === 'TimeoutError'
              ? 'The export took too long. Your report is still available. Narrow the filters or try CSV.'
              : `Unable to export ${format.toUpperCase()}. Your report is still available; try again or choose another format.`;
        },
      });
  }

  displayValue(value: any, index: number): string {
    if (value === null || value === undefined || value === '') {
      return '\u2014';
    }
    if (this.isDecimal(index)) {
      return this.toDecimal(value);
    }
    if (this.columnTypes[index] === 'DATE' && Array.isArray(value) && value.length === 3) {
      return `${value[0]}-${String(value[1]).padStart(2, '0')}-${String(value[2]).padStart(2, '0')}`;
    }
    return String(value);
  }

  toDecimal(value: number) {
    const configured = Number(this.dataObject.decimalChoice ?? 2);
    const decimalChoice = Number.isInteger(configured) && configured >= 0 && configured <= 20 ? configured : 2;
    return this.decimalPipe.transform(value, `1.${decimalChoice}-${decimalChoice}`);
  }

  isNumeric(index: number) {
    return this.isDecimal(index) || this.columnTypes[index] === 'INTEGER';
  }

  isDecimal(index: number) {
    return this.columnTypes[index] === 'DECIMAL';
  }
}
