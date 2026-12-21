import { Component, OnDestroy, OnInit, ChangeDetectionStrategy } from '@angular/core';
import { UntypedFormBuilder, UntypedFormGroup, Validators } from '@angular/forms';
import { ActivatedRoute } from '@angular/router';
import { EMPTY, Subject, Subscription } from 'rxjs';
import { expand, finalize, map, reduce, takeUntil, timeout } from 'rxjs/operators';
import { Dates } from 'app/core/utils/dates';
import { SettingsService } from 'app/settings/settings.service';
import { SystemService } from '../system.service';

@Component({
  selector: 'mifosx-audit-trails',
  templateUrl: './audit-trails.component.html',
  styleUrls: ['./audit-trails.component.scss'],
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: false,
})
export class AuditTrailsComponent implements OnInit, OnDestroy {
  form: UntypedFormGroup;
  template: any = { appUsers: [], actionNames: [], entityNames: [], processingResults: [] };
  rows: any[] = [];
  total = 0;
  pageIndex = 0;
  pageSize = 10;
  orderBy = 'id';
  sortOrder = 'desc';
  loading = false;
  error = '';
  exporting = false;
  exportError = '';
  filters: { type: string; value: any }[] = [];
  readonly columns = [
    { key: 'id', label: 'Trail ID' },
    { key: 'resourceId', label: 'Resource' },
    { key: 'processingResult', label: 'Status' },
    { key: 'maker', label: 'Made by' },
    { key: 'actionName', label: 'Action' },
    { key: 'entityName', label: 'Entity' },
    { key: 'officeName', label: 'Office' },
    { key: 'madeOnDate', label: 'Made on' },
    { key: 'checker', label: 'Checked by' },
    { key: 'checkedOnDate', label: 'Checked on' },
  ];
  private destroy$ = new Subject<void>();
  private request: Subscription;
  private exportRequest: Subscription;
  constructor(
    private route: ActivatedRoute,
    private systemService: SystemService,
    private dateUtils: Dates,
    private settingsService: SettingsService,
    formBuilder: UntypedFormBuilder,
  ) {
    this.form = formBuilder.group(
      {
        resourceId: ['', [Validators.pattern(/^[1-9][0-9]*$/), Validators.maxLength(19)]],
        processingResult: [''],
        makerId: [''],
        checkerId: [''],
        actionName: [''],
        entityName: [''],
        makerDateTimeFrom: [''],
        makerDateTimeTo: [''],
        checkerDateTimeFrom: [''],
        checkerDateTimeTo: [''],
      },
      {
        validators: (control) => {
          const value = control.value;
          return (value.makerDateTimeFrom &&
            value.makerDateTimeTo &&
            value.makerDateTimeFrom > value.makerDateTimeTo) ||
            (value.checkerDateTimeFrom &&
              value.checkerDateTimeTo &&
              value.checkerDateTimeFrom > value.checkerDateTimeTo)
            ? { dateOrder: true }
            : null;
        },
      },
    );
    this.route.data.pipe(takeUntil(this.destroy$)).subscribe((data) => {
      const template = data.auditTrailSearchTemplate || {};
      this.template = {
        appUsers: [],
        actionNames: [],
        entityNames: [],
        ...template,
        processingResults: template.processingResults || template.statuses || [],
      };
    });
  }
  ngOnInit() {
    this.applyFilters();
  }
  applyFilters() {
    this.form.markAllAsTouched();
    if (this.form.invalid) {
      return;
    }
    this.filters = Object.entries(this.form.value).map(([type, value]) => ({ type, value: value ?? '' }));
    this.filters.push(
      { type: 'locale', value: this.settingsService.language.code },
      { type: 'dateFormat', value: 'yyyy-MM-dd' },
    );
    this.pageIndex = 0;
    this.load();
  }
  resetFilters() {
    this.form.reset({});
    this.applyFilters();
  }
  changePage(event: { pageIndex: number; pageSize: number }) {
    this.pageIndex = event.pageIndex;
    this.pageSize = event.pageSize;
    this.load();
  }
  sort(key: string) {
    if (!this.columns.some((column) => column.key === key)) {
      return;
    }
    this.sortOrder = this.orderBy === key && this.sortOrder === 'asc' ? 'desc' : 'asc';
    this.orderBy = key;
    this.pageIndex = 0;
    this.load();
  }
  load() {
    this.request?.unsubscribe();
    this.loading = true;
    this.error = '';
    this.rows = [];
    this.total = 0;
    this.request = this.systemService
      .getAuditTrails(this.filters, this.orderBy, this.sortOrder, this.pageIndex * this.pageSize, this.pageSize)
      .pipe(
        timeout(15000),
        takeUntil(this.destroy$),
        finalize(() => (this.loading = false)),
      )
      .subscribe({
        next: (result) => {
          this.rows = result.pageItems || [];
          this.total = result.totalFilteredRecords || 0;
        },
        error: () =>
          (this.error = 'Audit records could not be loaded. Your filters are kept; use Refresh to try again.'),
      });
  }
  date(value: any): string {
    if (value == null || value === '') {
      return '—';
    }
    return this.dateUtils.formatDate(
      Array.isArray(value) ? this.dateUtils.parseDate(value) : value,
      this.settingsService.dateFormat || 'dd MMM yyyy',
    );
  }
  cell(row: any, key: string): any {
    return key === 'madeOnDate' || key === 'checkedOnDate' ? this.date(row[key]) : row[key] ?? '—';
  }
  downloadCSV() {
    if (this.exporting) {
      return;
    }
    this.exporting = true;
    this.exportError = '';
    const filters = this.filters.map((value) => ({ ...value }));
    const order = this.orderBy;
    const direction = this.sortOrder;
    const size = 100;
    let expectedTotal: number;
    const seen = new Set<number>();
    const page = (offset: number) =>
      this.systemService.getAuditTrails(filters, order, direction, offset, size).pipe(
        timeout(15000),
        map((response) => {
          if (expectedTotal == null) {
            expectedTotal = response.totalFilteredRecords;
          }
          const rows = response.pageItems || [];
          if (
            !Number.isSafeInteger(expectedTotal) ||
            expectedTotal < 0 ||
            response.totalFilteredRecords !== expectedTotal ||
            rows.length !== Math.min(size, Math.max(0, expectedTotal - offset))
          ) {
            throw new Error('Incomplete export page');
          }
          for (const row of rows) {
            if (seen.has(row.id)) {
              throw new Error('Duplicate export row');
            }
            seen.add(row.id);
          }
          return response;
        }),
      );
    const csvCell = (value: any) => {
      let text = String(value ?? '');
      if (/^[\s]*[=+@-]/.test(text)) {
        text = '\'' + text;
      }
      return '"' + text.replace(/"/g, '""') + '"';
    };
    this.exportRequest = page(0)
      .pipe(
        expand((response: any, index) =>
          response.pageItems?.length && (index + 1) * size < response.totalFilteredRecords
            ? page((index + 1) * size)
            : EMPTY,
        ),
        reduce((rows: any[], response: any) => rows.concat(response.pageItems || []), []),
        takeUntil(this.destroy$),
        finalize(() => (this.exporting = false)),
      )
      .subscribe({
        next: (rows: any[]) => {
          const columns = [...this.columns, { key: 'clientName', label: 'Client' }];
          const csv = [
            columns.map((column) => csvCell(column.label)).join(','),
            ...rows.map((row) => columns.map((column) => csvCell(this.cell(row, column.key))).join(',')),
          ].join('\r\n');
          const url = URL.createObjectURL(new Blob(['\uFEFF', csv], { type: 'text/csv;charset=utf-8;' }));
          const link = document.createElement('a');
          link.href = url;
          link.download = 'Audit Trails.csv';
          document.body.appendChild(link);
          link.click();
          link.remove();
          setTimeout(() => URL.revokeObjectURL(url), 1000);
        },
        error: () => (this.exportError = 'Unable to export all audit records. Please try again.'),
      });
  }
  ngOnDestroy() {
    this.request?.unsubscribe();
    this.exportRequest?.unsubscribe();
    this.destroy$.next();
    this.destroy$.complete();
  }
}
