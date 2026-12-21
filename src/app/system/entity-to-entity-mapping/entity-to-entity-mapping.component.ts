import { Component, OnInit, OnDestroy, TemplateRef, ChangeDetectionStrategy } from '@angular/core';
import { UntypedFormBuilder, UntypedFormGroup } from '@angular/forms';
import { ActivatedRoute } from '@angular/router';
import { MatDialog, MatDialogRef } from '@angular/material/dialog';
import { forkJoin, Subject, Subscription } from 'rxjs';
import { finalize, takeUntil, timeout } from 'rxjs/operators';
import { AuthenticationService } from 'app/core/authentication/authentication.service';
import { SystemService } from '../system.service';

@Component({
  selector: 'mifosx-entity-to-entity-mapping',
  templateUrl: './entity-to-entity-mapping.component.html',
  styleUrls: ['./entity-to-entity-mapping.component.scss'],
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: false,
})
export class EntityToEntityMappingComponent implements OnInit, OnDestroy {
  types: any[] = [];
  selected = 0;
  fromId = 0;
  toId = 0;
  firstOptions: any[] = [];
  secondOptions: any[] = [];
  rows: any[] = [];
  query = '';
  page = 0;
  pageSize = 10;
  loading = false;
  reading = false;
  pending = false;
  uncertain = false;
  editorOpen = false;
  confirming = false;
  error = '';
  notice = '';
  editorError = '';
  editor: UntypedFormGroup;
  editingId = 0;
  deleteRow: any;
  private original = '';
  private destroyed = new Subject<void>();
  private lookup: Subscription;
  private request: Subscription;
  private dialogRef: MatDialogRef<any>;
  readonly labels: { [key: number]: [string, string] } = {
    1: ['Office', 'Loan product'],
    2: ['Office', 'Savings product'],
    3: ['Office', 'Charge'],
    4: ['Role', 'Loan product'],
    5: ['Role', 'Savings product'],
  };
  constructor(
    private route: ActivatedRoute,
    private service: SystemService,
    private fb: UntypedFormBuilder,
    private dialog: MatDialog,
    private auth: AuthenticationService,
  ) {}
  ngOnInit(): void {
    this.route.data.pipe(takeUntil(this.destroyed)).subscribe((data) => {
      this.lookup?.unsubscribe();
      this.request?.unsubscribe();
      this.dialogRef?.close(false);
      this.types = Array.isArray(data.entityMappings) ? data.entityMappings.filter((t) => this.labels[t.id]) : [];
      this.selected = 0;
      this.rows = [];
      this.firstOptions = [];
      this.secondOptions = [];
      this.loading = this.reading = this.pending = this.uncertain = this.editorOpen = this.confirming = false;
      this.error = this.notice = '';
    });
  }
  has(permission: string): boolean {
    const p = this.auth.getCredentials()?.permissions || [];
    return p.includes('ALL_FUNCTIONS') || p.includes(permission);
  }
  label(id: number): string {
    return this.labels[id] ? this.labels[id].join(' → ') : 'Mapping';
  }
  get firstLabel(): string {
    return this.labels[this.selected]?.[0] || 'Source';
  }
  get secondLabel(): string {
    return this.labels[this.selected]?.[1] || 'Destination';
  }
  get busy(): boolean {
    return this.loading || this.reading || this.pending || this.editorOpen || this.confirming;
  }
  get locked(): boolean {
    return this.busy || this.uncertain || !!this.notice;
  }
  choose(value: any): void {
    const id = Number(value);
    if (
      this.editorOpen ||
      this.confirming ||
      this.pending ||
      this.uncertain ||
      this.notice ||
      !this.types.some((t) => t.id === id)
    ) {
      return;
    }
    this.lookup?.unsubscribe();
    this.request?.unsubscribe();
    this.selected = id;
    this.fromId = this.toId = 0;
    this.rows = [];
    this.firstOptions = [];
    this.secondOptions = [];
    this.page = 0;
    this.query = '';
    this.error = '';
    this.loading = true;
    const first = id <= 3 ? this.service.getOffices() : this.service.getRoles();
    const second = [1, 4].includes(id)
      ? this.service.getLoanProducts()
      : [2, 5].includes(id)
      ? this.service.getSavingProducts()
      : this.service.getCharges();
    this.lookup = forkJoin([first, second])
      .pipe(
        timeout(30000),
        takeUntil(this.destroyed),
        finalize(() => (this.loading = false)),
      )
      .subscribe({
        next: ([a, b]) => {
          if (!Array.isArray(a) || !Array.isArray(b)) {
            this.error = 'Mapping options could not be read.';
            return;
          }
          this.firstOptions = a;
          this.secondOptions = b;
          this.loading = false;
          this.loadRows();
        },
        error: () => (this.error = 'Could not load mapping options. Choose the mapping type again to retry.'),
      });
  }
  private known(options: any[], id: number, all: boolean = false): boolean {
    return (all && id === 0) || (Number.isInteger(id) && id > 0 && options.some((option) => option.id === id));
  }
  loadRows(): void {
    if (
      this.busy ||
      !this.selected ||
      !this.known(this.firstOptions, this.fromId, true) ||
      !this.known(this.secondOptions, this.toId, true)
    ) {
      return;
    }
    this.reading = true;
    this.error = '';
    this.rows = [];
    this.page = 0;
    this.request?.unsubscribe();
    this.request = this.service
      .getEntitytoEntityData(this.selected, this.fromId, this.toId)
      .pipe(
        timeout(30000),
        takeUntil(this.destroyed),
        finalize(() => (this.reading = false)),
      )
      .subscribe({
        next: (value) => {
          if (!Array.isArray(value)) {
            this.error = 'Mappings could not be read.';
            return;
          }
          this.rows = value;
          this.uncertain = false;
          this.notice = '';
        },
        error: () => (this.error = 'Could not retrieve mappings. Try again.'),
      });
  }
  clearResults(): void {
    this.rows = [];
    this.query = '';
    this.page = 0;
  }
  get filtered(): any[] {
    const q = this.query.trim().toLowerCase();
    return this.rows.filter((row) => [row.fromEntity, row.toEntity, row.mapId].join(' ').toLowerCase().includes(q));
  }
  get pageCount(): number {
    return Math.max(1, Math.ceil(this.filtered.length / this.pageSize));
  }
  get visibleRows(): any[] {
    return this.filtered.slice(this.page * this.pageSize, (this.page + 1) * this.pageSize);
  }
  filter(): void {
    this.page = 0;
  }
  size(value: any): void {
    if ([10, 25, 50, 100].includes(Number(value))) {
      this.pageSize = Number(value);
      this.page = 0;
    }
  }
  move(delta: number): void {
    const next = this.page + delta;
    if (Number.isInteger(next) && next >= 0 && next < this.pageCount) {
      this.page = next;
    }
  }
  iso(value: any): string {
    if (value === null || value === undefined || value === '') {
      return '';
    }
    let v = '';
    if (Array.isArray(value) && value.length === 3 && value.every((n) => Number.isInteger(n))) {
      v =
        String(value[0]).padStart(4, '0') +
        '-' +
        String(value[1]).padStart(2, '0') +
        '-' +
        String(value[2]).padStart(2, '0');
    } else if (typeof value === 'string') {
      v = value;
    }
    if (!/^\d{4}-\d{2}-\d{2}$/.test(v)) {
      return '';
    }
    const date = new Date(v + 'T00:00:00Z');
    return Number.isFinite(date.getTime()) && date.toISOString().slice(0, 10) === v ? v : '';
  }
  openEditor(template: TemplateRef<any>, row?: any): void {
    if (
      this.locked ||
      !this.selected ||
      !this.firstOptions.length ||
      !this.secondOptions.length ||
      !this.has((row ? 'UPDATE' : 'CREATE') + '_ENTITYMAPPING') ||
      (row && (!this.rows.includes(row) || !Number.isInteger(row.mapId) || row.mapId <= 0))
    ) {
      return;
    }
    this.editorError = '';
    this.editingId = row?.mapId || 0;
    if (!row) {
      this.showEditor(template, { fromId: this.fromId || null, toId: this.toId || null });
      return;
    }
    this.reading = true;
    this.request = this.service
      .getMapIdData(row.mapId)
      .pipe(
        timeout(30000),
        takeUntil(this.destroyed),
        finalize(() => (this.reading = false)),
      )
      .subscribe({
        next: (result) => {
          const value = Array.isArray(result) && result.length === 1 ? result[0] : null;
          if (
            !value ||
            value.relationId !== this.selected ||
            !this.known(this.firstOptions, value.fromId) ||
            !this.known(this.secondOptions, value.toId) ||
            (value.startDate && !this.iso(value.startDate)) ||
            (value.endDate && !this.iso(value.endDate))
          ) {
            this.error = 'This mapping is unavailable or its saved options have changed. Refresh before editing.';
            return;
          }
          this.showEditor(template, value);
        },
        error: () => (this.error = 'Could not load this mapping. Try again.'),
      });
  }
  private showEditor(template: TemplateRef<any>, value: any): void {
    this.editor = this.fb.group({
      fromId: [value.fromId],
      toId: [value.toId],
      startDate: [this.iso(value.startDate)],
      endDate: [this.iso(value.endDate)],
    });
    this.original = JSON.stringify(this.editor.value);
    this.editorOpen = true;
    this.dialogRef = this.dialog.open(template, {
      width: '720px',
      maxWidth: 'calc(100vw - 32px)',
      maxHeight: '90vh',
      ariaLabel: this.editingId ? 'Edit entity mapping' : 'Add entity mapping',
      autoFocus: 'first-tabbable',
      disableClose: true,
    });
    this.dialogRef
      .afterClosed()
      .pipe(takeUntil(this.destroyed))
      .subscribe(() => (this.editorOpen = false));
  }
  get valid(): boolean {
    const v = this.editor?.value;
    return (
      !!v &&
      this.known(this.firstOptions, v.fromId) &&
      this.known(this.secondOptions, v.toId) &&
      (!v.startDate || this.iso(v.startDate) === v.startDate) &&
      (!v.endDate || this.iso(v.endDate) === v.endDate) &&
      (!v.startDate || !v.endDate || v.endDate >= v.startDate)
    );
  }
  get changed(): boolean {
    return !this.editingId || JSON.stringify(this.editor?.value) !== this.original;
  }
  submit(): void {
    if (
      !this.editorOpen ||
      this.pending ||
      this.uncertain ||
      this.notice ||
      !this.has((this.editingId ? 'UPDATE' : 'CREATE') + '_ENTITYMAPPING')
    ) {
      return;
    }
    if (!this.valid || !this.changed) {
      this.editorError = 'Choose valid entities and dates. The end date cannot be earlier than the start date.';
      return;
    }
    const v = this.editor.value;
    const payload = {
      fromId: v.fromId,
      toId: v.toId,
      startDate: v.startDate || null,
      endDate: v.endDate || null,
      dateFormat: 'yyyy-MM-dd',
      locale: 'en',
    };
    this.pending = true;
    this.editorError = '';
    const request = this.editingId
      ? this.service.editMapping(this.editingId, payload)
      : this.service.createMapping(this.selected, payload);
    this.request = request
      .pipe(
        timeout(30000),
        takeUntil(this.destroyed),
        finalize(() => (this.pending = false)),
      )
      .subscribe({
        next: (result) => {
          this.notice = result?.resourceId
            ? 'Mapping saved. Refresh to load the current list.'
            : 'Request submitted for approval. Refresh to check the saved mappings.';
          this.dialogRef?.close(false);
        },
        error: (error) => this.fail(error, true),
      });
  }
  cancelEditor(): void {
    if (!this.pending) {
      this.dialogRef?.close(false);
    }
  }
  remove(template: TemplateRef<any>, row: any): void {
    if (
      this.locked ||
      !this.has('DELETE_ENTITYMAPPING') ||
      !this.rows.includes(row) ||
      !Number.isInteger(row.mapId) ||
      row.mapId <= 0
    ) {
      return;
    }
    this.deleteRow = { ...row };
    const id = row.mapId;
    const selected = this.selected;
    this.confirming = true;
    this.dialogRef = this.dialog.open(template, {
      width: '580px',
      maxWidth: 'calc(100vw - 32px)',
      maxHeight: '90vh',
      ariaLabel: 'Delete entity mapping',
      autoFocus: 'first-tabbable',
    });
    this.dialogRef
      .afterClosed()
      .pipe(takeUntil(this.destroyed))
      .subscribe((yes) => {
        this.confirming = false;
        if (
          yes !== true ||
          this.locked ||
          !this.has('DELETE_ENTITYMAPPING') ||
          this.selected !== selected ||
          !this.rows.some((item) => item.mapId === id)
        ) {
          return;
        }
        this.pending = true;
        this.request = this.service
          .deleteMapping(id)
          .pipe(
            timeout(30000),
            takeUntil(this.destroyed),
            finalize(() => (this.pending = false)),
          )
          .subscribe({
            next: (result) =>
              (this.notice = result?.resourceId
                ? 'Mapping removed. Refresh to load the current list.'
                : 'Deletion requested. Refresh to check approval.'),
            error: (error) => this.fail(error, false),
          });
      });
  }
  closeDelete(value: boolean): void {
    this.dialogRef?.close(value);
  }
  private fail(error: any, editor: boolean): void {
    this.uncertain = ![400, 401, 403, 404, 409, 422].includes(error?.status);
    const message = this.uncertain
      ? 'The result is unconfirmed. Close this dialog and refresh before trying again.'
      : 'The request was rejected. Check access, dates and duplicate mappings. Your draft is retained.';
    if (editor) {
      this.editorError = message;
    } else {
      this.error = message;
    }
  }
  ngOnDestroy(): void {
    this.destroyed.next();
    this.destroyed.complete();
    this.lookup?.unsubscribe();
    this.request?.unsubscribe();
    this.dialogRef?.close(false);
  }
}
