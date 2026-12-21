import { Component, OnDestroy, OnInit, ChangeDetectionStrategy } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable, Subject, forkJoin } from 'rxjs';
import { finalize, takeUntil, timeout } from 'rxjs/operators';
import { AuthenticationService } from 'app/core/authentication/authentication.service';
import { formErrorMessage } from 'app/core/http/request-error-message';

@Component({
  selector: 'mifosx-client-import',
  templateUrl: './client-import.component.html',
  styleUrls: ['./client-import.component.scss'],
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: false,
})
export class ClientImportComponent implements OnInit, OnDestroy {
  constructor(
    private http: HttpClient,
    auth: AuthenticationService,
  ) {
    this.userId = auth.getCredentials()?.userId;
  }
  get forms(): any[] {
    return this.catalog.filter(
      (item) =>
        item.canCreate &&
        (!item.subtype || item.subtype === (this.legalForm === '1' ? 'Person' : 'Entity')) &&
        item.name.toLowerCase().includes(this.filter.toLowerCase()),
    );
  }
  get isMaker(): boolean {
    return this.batch?.maker_id === this.userId;
  }
  get isChecker(): boolean {
    return this.batch?.checker_id === this.userId;
  }
  get pending(): number {
    return this.batch?.rows?.filter((row: any) => row.status === 'PENDING').length || 0;
  }
  get completed(): number {
    return this.batch?.rows?.filter((row: any) => row.status === 'COMPLETED').length || 0;
  }
  offices: any[] = [];
  catalog: any[] = [];
  batches: any[] = [];
  officeId = '';
  legalForm = '1';
  selected: string[] = [];
  filter = '';
  file: File;
  preview: any;
  batch: any;
  note = '';
  busy = false;
  processing = false;
  private processTimer: any;
  error = '';
  success = '';
  readonly userId: number;
  private readonly destroyed = new Subject<void>();
  private readonly base = '/bancro/client-imports';

  static csv(rows: any[][]): string {
    return (
      '\uFEFF' +
      rows
        .map((row) =>
          row
            .map((value) => {
              let text = String(value ?? '');
              if (/^[\s]*[=+@-]/.test(text)) {
                text = '\'' + text;
              }
              return '"' + text.replace(/"/g, '""') + '"';
            })
            .join(','),
        )
        .join('\r\n')
    );
  }
  ngOnInit(): void {
    this.run(
      forkJoin({
        offices: this.http.get<any[]>('/offices'),
        catalog: this.http.get<any[]>(`${this.base}/catalog`),
        batches: this.http.get<any[]>(this.base),
      }),
      (data) => {
        this.offices = data.offices;
        this.catalog = data.catalog;
        this.batches = data.batches;
      },
    );
  }
  ngOnDestroy(): void {
    this.processing = false;
    clearTimeout(this.processTimer);
    this.destroyed.next();
    this.destroyed.complete();
  }
  toggle(name: string, checked: boolean): void {
    this.selected = checked ? [...this.selected, name] : this.selected.filter((item) => item !== name);
  }
  typeChanged(): void {
    this.selected = [];
  }
  private run<T>(request: Observable<T>, done: (result: T) => void): void {
    if (this.busy) {
      return;
    }
    this.busy = true;
    this.error = '';
    this.success = '';
    request
      .pipe(
        timeout(120000),
        takeUntil(this.destroyed),
        finalize(() => (this.busy = false)),
      )
      .subscribe({
        next: done,
        error: (error) => {
          this.processing = false;
          this.error =
            formErrorMessage(error, 'Operations / Client imports') +
            ' Your file and saved batch remain available. Refresh the batch before retrying.';
        },
      });
  }
  download(): void {
    if (!this.officeId || this.selected.length > 20) {
      return;
    }
    let params = new HttpParams().set('officeId', this.officeId).set('legalForm', this.legalForm);
    this.selected.forEach((table) => (params = params.append('table', table)));
    this.run(this.http.get(`${this.base}/template`, { params, responseType: 'blob' }), (blob) => {
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = 'Bancro_Client_Import.xlsx';
      link.click();
      setTimeout(() => URL.revokeObjectURL(url), 1000);
    });
  }
  choose(event: any): void {
    this.file = event.target.files?.[0];
    this.preview = null;
    this.error = '';
    this.success = '';
    if (this.file && (!/\.xlsx$/i.test(this.file.name) || !this.file.size || this.file.size > 5 * 1024 * 1024)) {
      this.file = null;
      this.error = 'Choose a non-empty XLSX workbook of up to 5 MB.';
    }
  }
  validate(): void {
    if (!this.file) {
      return;
    }
    const data = new FormData();
    data.append('file', this.file);
    this.run(this.http.post(`${this.base}/preview`, data), (result) => (this.preview = result));
  }
  save(): void {
    if (!this.file || !this.preview?.valid) {
      return;
    }
    this.pause();
    const data = new FormData();
    data.append('file', this.file);
    this.run(this.http.post(this.base, data), (result) => {
      this.batch = result;
      this.success = 'Batch saved. Review its client and custom-form details, then submit for independent approval.';
    });
  }
  refresh(): void {
    this.run(this.http.get<any[]>(this.base), (result) => (this.batches = result));
  }
  open(id: string): void {
    this.pause();
    this.run(this.http.get(`${this.base}/${id}`), (result) => {
      this.batch = result;
      this.note = '';
    });
  }
  action(action: string): void {
    if (!this.batch || (action === 'reject' && !this.note.trim())) {
      return;
    }
    this.run(
      this.http.post(`${this.base}/${this.batch.id}/${action}`, { note: this.note }),
      (result) => (this.batch = result),
    );
  }
  process(): void {
    if (!this.batch) {
      return;
    }
    this.processing = true;
    this.run(this.http.post(`${this.base}/${this.batch.id}/process`, {}), (result) => {
      this.batch = result;
      this.success =
        'Processing results saved. Completed clients will not be created again. Continue if rows remain pending.';
      if (this.pending && this.processing) {
        this.processTimer = setTimeout(() => this.process(), 250);
      } else {
        this.processing = false;
      }
    });
  }
  pause(): void {
    this.processing = false;
    clearTimeout(this.processTimer);
  }
  customerName(row: any): string {
    return (
      row.payload.fullname ||
      [row.payload.firstname, row.payload.lastname].filter(Boolean).join(' ') ||
      `Existing client ${row.client_id || ''}`
    );
  }
  reviewFields(payload: any): { label: string; value: any }[] {
    const fields: { label: string; value: any }[] = [];
    Object.entries(payload || {}).forEach(([key, value]) => {
      if (['datatables', 'address', 'locale', 'dateFormat', 'dateTimeFormat'].includes(key)) {
        return;
      }
      if (value && typeof value === 'object') {
        fields.push(...this.reviewFields(value));
      } else {
        fields.push({
          label: key.replace(/([a-z])([A-Z])/g, '$1 $2').replace(/^./, (c) => c.toUpperCase()),
          value: typeof value === 'boolean' ? (value ? 'Yes' : 'No') : value,
        });
      }
    });
    return fields;
  }
  exportResults(): void {
    const rows = this.batch
      ? [
          ['Reference', 'Source row', 'Status', 'Client ID', 'Result'],
          ...this.batch.rows.map((r: any) => [r.import_reference, r.row_index, r.status, r.client_id, r.error || '']),
        ]
      : [
          ['Sheet', 'Row', 'Field', 'Correction'],
          ...(this.preview?.errors || []).map((e: any) => [e.sheet, e.row, e.field, e.message]),
        ];
    const url = URL.createObjectURL(new Blob([ClientImportComponent.csv(rows)], { type: 'text/csv;charset=utf-8' }));
    const link = document.createElement('a');
    link.href = url;
    link.download = this.batch ? 'Bancro_Import_Results.csv' : 'Bancro_Import_Validation.csv';
    link.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }
}
