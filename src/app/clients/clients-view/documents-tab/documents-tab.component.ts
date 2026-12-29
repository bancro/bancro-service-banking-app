import { DocumentPreviewComponent } from 'app/shared/document-preview.component';
import { formErrorMessage } from 'app/core/http/request-error-message';
import { Component, OnInit, OnDestroy, TemplateRef, ViewChild, ChangeDetectionStrategy } from '@angular/core';
import { Subject } from 'rxjs';
import { takeUntil } from 'rxjs/operators';
import { ActivatedRoute } from '@angular/router';
import { HttpClient } from '@angular/common/http';
import { MatDialog, MatDialogRef } from '@angular/material/dialog';
import { FormBuilder, Validators } from '@angular/forms';
import { ClientsService } from '../../clients.service';
import { DeleteDialogComponent } from '../../../shared/delete-dialog/delete-dialog.component';

@Component({
  selector: 'mifosx-documents-tab',
  templateUrl: './documents-tab.component.html',
  styleUrls: ['./documents-tab.component.scss'],
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: false,
})
export class DocumentsTabComponent implements OnInit, OnDestroy {
  @ViewChild('uploadEditor') uploadEditor: TemplateRef<unknown>;
  entityDocuments: any[] = [];
  entityId: string;
  private readonly destroyed = new Subject<void>();
  private readonly contextChanged = new Subject<void>();
  private readonly readCancelled = new Subject<void>();
  entityType = 'clients';
  types: { id: number; name: string }[] = [];
  checklist: string[] = [];
  checklistLoaded = false;
  loading = false;
  busy = false;
  uncertain = false;
  error = '';
  uploadError = '';
  filter = '';
  search = '';
  page = 0;
  selectedFile: File;
  editing: any;
  dialogRef: MatDialogRef<unknown>;
  form = this.fb.group({
    name: ['', [Validators.required, Validators.maxLength(250)]],
    documentTypeId: ['', Validators.required],
    description: ['', Validators.maxLength(1000)],
  });

  constructor(
    private route: ActivatedRoute,
    private clients: ClientsService,
    private http: HttpClient,
    private fb: FormBuilder,
    public dialog: MatDialog,
  ) {}
  ngOnInit() {
    this.route.parent.paramMap.pipe(takeUntil(this.destroyed)).subscribe((params) => {
      const id = params.get('clientId');
      if (id === this.entityId) {
        return;
      }
      this.contextChanged.next();
      this.readCancelled.next();
      this.dialogRef?.close();
      this.entityId = id;
      this.entityDocuments = [];
      this.types = [];
      this.checklist = [];
      this.search = '';
      this.filter = '';
      this.page = 0;
      this.selectedFile = null;
      this.editing = null;
      this.busy = false;
      this.uncertain = false;
      this.uploadError = '';
      if (id) {
        this.refresh();
      }
    });
  }
  ngOnDestroy() {
    this.destroyed.next();
    this.contextChanged.next();
    this.readCancelled.next();
    this.dialogRef?.close();
    this.destroyed.complete();
    this.contextChanged.complete();
    this.readCancelled.complete();
  }
  refresh() {
    this.readCancelled.next();
    this.loading = true;
    this.error = '';
    this.checklistLoaded = false;
    this.clients
      .getClientDocuments(this.entityId)
      .pipe(takeUntil(this.readCancelled))
      .subscribe({
        next: (documents: any) => {
          this.entityDocuments = documents;
          this.page = 0;
          this.loading = false;
        },
        error: () => {
          this.error = 'Unable to load documents.';
          this.loading = false;
        },
      });
    this.http
      .get<any>(`/bancro/document-types/clients/${this.entityId}/options`)
      .pipe(takeUntil(this.readCancelled))
      .subscribe({
        next: (value) => (this.types = value.types),
        error: () => (this.error = 'Unable to load document types. Refresh before uploading.'),
      });
    this.http
      .get<any>(`/bancro/kyc/${this.entityId}/activation-checklist`)
      .pipe(takeUntil(this.readCancelled))
      .subscribe({
        next: (value) => {
          this.checklist = value.missing;
          this.checklistLoaded = true;
        },
        error: () => {
          this.checklistLoaded = false;
        },
      });
  }
  get filtered() {
    return this.entityDocuments.filter(
      (document) =>
        (!this.filter || String(document.documentTypeId) === this.filter) &&
        `${document.name} ${document.fileName}`.toLowerCase().includes(this.search.trim().toLowerCase()),
    );
  }
  get rows() {
    return this.filtered.slice(this.page * 10, (this.page + 1) * 10);
  }
  open(document: any = null) {
    this.editing = document;
    this.selectedFile = null;
    this.uploadError = '';
    this.uncertain = false;
    this.form.reset({
      name: document?.name || '',
      description: document?.description || '',
      documentTypeId: document?.documentTypeId ? String(document.documentTypeId) : '',
    });
    this.dialogRef = this.dialog.open(this.uploadEditor, { width: '620px', maxWidth: '94vw' });
  }
  selectFile(event: Event) {
    this.selectedFile = (event.target as HTMLInputElement).files?.[0] || null;
    if (this.selectedFile && !this.form.controls.name.value) {
      this.form.controls.name.setValue(this.selectedFile.name);
    }
  }
  save() {
    if (this.busy || this.uncertain) {
      return;
    }
    this.form.markAllAsTouched();
    if (this.form.invalid || !this.form.controls.name.value.trim() || (!this.editing && !this.selectedFile)) {
      this.uploadError = 'Choose a document type, enter a name and select a file.';
      return;
    }
    if (
      this.selectedFile &&
      (this.selectedFile.size > 10 * 1024 * 1024 || !/\.(pdf|png|jpe?g)$/i.test(this.selectedFile.name))
    ) {
      this.uploadError = 'Choose a PDF, PNG or JPEG file up to 10 MB.';
      return;
    }
    const value = this.form.getRawValue();
    const data = new FormData();
    data.append('name', value.name.trim());
    data.append('description', value.description || '');
    data.append('documentTypeId', value.documentTypeId);
    if (this.selectedFile) {
      data.append('file', this.selectedFile);
    }
    this.busy = true;
    this.dialogRef.disableClose = true;
    this.uploadError = '';
    const request = this.editing
      ? this.http.put(`/clients/${this.entityId}/documents/${this.editing.id}`, data)
      : this.clients.uploadClientDocument(this.entityId, data);
    request.pipe(takeUntil(this.contextChanged)).subscribe({
      next: () => {
        this.busy = false;
        this.dialogRef.close();
        this.refresh();
      },
      error: (error) => {
        this.busy = false;
        this.dialogRef.disableClose = false;
        this.uncertain = !error.status || error.status >= 500;
        this.uploadError =
          formErrorMessage(error, 'Customers / Documents / Save document') + ' Your file and entries are retained.';
      },
    });
  }
  previewDocument(document: any): void {
    this.clients
      .downloadClientDocument(this.entityId, document.id)
      .pipe(takeUntil(this.contextChanged))
      .subscribe({
        next: (blob) =>
          this.dialog.open(DocumentPreviewComponent, {
            width: '900px',
            maxWidth: '94vw',
            data: { title: document.name, blob },
          }),
        error: () =>
          (this.error = 'Customers / Document preview: unable to load this file. Your saved record is unchanged.'),
      });
  }
  downloadDocument(document: any) {
    this.clients
      .downloadClientDocument(this.entityId, document.id)
      .pipe(takeUntil(this.contextChanged))
      .subscribe({
        next: (blob) => {
          const url = URL.createObjectURL(blob);
          const link = window.document.createElement('a');
          link.href = url;
          link.download = document.fileName || document.name;
          link.click();
          setTimeout(() => URL.revokeObjectURL(url), 60000);
        },
        error: () => (this.error = 'Unable to download the document.'),
      });
  }
  deleteDocument(document: any) {
    this.dialog
      .open(DeleteDialogComponent, { data: { deleteContext: `Document: ${document.name}` } })
      .afterClosed()
      .pipe(takeUntil(this.contextChanged))
      .subscribe((response) => {
        if (response?.delete) {
          this.clients
            .deleteClientDocument(this.entityId, document.id)
            .pipe(takeUntil(this.contextChanged))
            .subscribe({
              next: () => this.refresh(),
              error: () => (this.error = 'Document was not removed. Refresh and try again.'),
            });
        }
      });
  }
}
