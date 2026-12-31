import { DocumentPreviewComponent } from 'app/shared/document-preview.component';
import { formErrorMessage } from 'app/core/http/request-error-message';
import { Component, TemplateRef, ViewChild, ChangeDetectionStrategy } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { MatDialog, MatDialogRef } from '@angular/material/dialog';
import { FormBuilder, Validators } from '@angular/forms';
import { forkJoin } from 'rxjs';
import { ClientsService } from '../../clients.service';
import { DeleteDialogComponent } from '../../../shared/delete-dialog/delete-dialog.component';

@Component({
  selector: 'mifosx-identities-tab',
  templateUrl: './identities-tab.component.html',
  styleUrls: ['./identities-tab.component.scss'],
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: false,
})
export class IdentitiesTabComponent {
  @ViewChild('identifierEditor') identifierEditor: TemplateRef<unknown>;
  @ViewChild('evidenceEditor') evidenceEditor: TemplateRef<unknown>;
  clientId = this.route.parent.snapshot.paramMap.get('clientId');
  clientIdentities: any[] = [];
  types: any[] = [];
  loading = false;
  busy = false;
  uncertain = false;
  error = '';
  editorError = '';
  search = '';
  page = 0;
  editing: any;
  selectedFile: File;
  evidenceName = '';
  dialogRef: MatDialogRef<unknown>;
  form = this.fb.group({
    documentTypeId: ['', Validators.required],
    documentKey: ['', [Validators.required, Validators.maxLength(50)]],
    description: ['', Validators.maxLength(500)],
    status: ['Active', Validators.required],
  });

  constructor(
    private route: ActivatedRoute,
    public dialog: MatDialog,
    private clients: ClientsService,
    private fb: FormBuilder,
  ) {
    this.route.data.subscribe((data: any) => {
      this.clientIdentities = data.clientIdentities || [];
      this.types = data.clientIdentifierTemplate?.allowedDocumentTypes || [];
    });
  }
  refresh() {
    this.loading = true;
    this.error = '';
    forkJoin([
      this.clients.getClientIdentifiersWithEvidence(this.clientId),
      this.clients.getClientIdentifierTemplate(this.clientId),
    ]).subscribe({
      next: ([rows, template]: any[]) => {
        this.clientIdentities = rows || [];
        this.types = template.allowedDocumentTypes || [];
        this.page = 0;
        this.loading = false;
      },
      error: () => {
        this.loading = false;
        this.error = 'Unable to refresh identifiers. Refresh before making another change.';
      },
    });
  }
  get filtered() {
    const query = this.search.trim().toLowerCase();
    return this.clientIdentities.filter((row) =>
      `${row.documentType?.name || ''} ${row.documentKey} ${row.description || ''}`.toLowerCase().includes(query),
    );
  }
  get rows() {
    return this.filtered.slice(this.page * 10, (this.page + 1) * 10);
  }
  active(row: any) {
    return (row.status?.code || row.status) === 'clientIdentifierStatusType.active';
  }
  compatible(row: any) {
    return this.types.some((type) => type.id === row.documentType?.id);
  }
  open(row: any = null) {
    this.editing = row;
    this.editorError = '';
    this.uncertain = false;
    this.form.reset({
      documentTypeId: row && this.compatible(row) ? String(row.documentType.id) : '',
      documentKey: row?.documentKey || '',
      description: row?.description || '',
      status: !row || this.active(row) ? 'Active' : 'Inactive',
    });
    this.dialogRef = this.dialog.open(this.identifierEditor, { width: '620px', maxWidth: '94vw' });
  }
  save() {
    if (this.busy || this.uncertain) {
      return;
    }
    this.form.markAllAsTouched();
    const value = this.form.getRawValue();
    if (
      this.form.invalid ||
      !value.documentKey.trim() ||
      !this.types.some((t) => String(t.id) === value.documentTypeId)
    ) {
      this.editorError = 'Choose an available identifier type and enter an identifier number.';
      return;
    }
    const typeName = this.types.find((type) => String(type.id) === String(value.documentTypeId))?.name || '';
    if (
      /\b(NIN|BVN)\b|national identification number|bank verification number/i.test(typeName) &&
      !/^\d{11}$/.test(value.documentKey.trim())
    ) {
      this.editorError = 'Customer identifiers / Identifier number: NIN and BVN must contain exactly 11 digits.';
      return;
    }
    const body = { ...value, documentTypeId: Number(value.documentTypeId), documentKey: value.documentKey.trim() };
    this.startSave();
    const request = this.editing
      ? this.clients.updateClientIdentifier(this.clientId, this.editing.id, body)
      : this.clients.addClientIdentifier(this.clientId, body);
    request.subscribe({ next: () => this.saved(), error: (error) => this.failed(error) });
  }
  openEvidence(row: any) {
    this.editing = row;
    this.selectedFile = null;
    this.evidenceName = '';
    this.editorError = '';
    this.uncertain = false;
    this.dialogRef = this.dialog.open(this.evidenceEditor, { width: '620px', maxWidth: '94vw' });
  }
  selectFile(event: Event) {
    this.selectedFile = (event.target as HTMLInputElement).files?.[0] || null;
    if (!this.evidenceName && this.selectedFile) {
      this.evidenceName = this.selectedFile.name;
    }
  }
  upload() {
    if (this.busy || this.uncertain) {
      return;
    }
    if (
      !this.evidenceName.trim() ||
      !this.selectedFile ||
      this.selectedFile.size > 10 * 1024 * 1024 ||
      !/\.(pdf|png|jpe?g)$/i.test(this.selectedFile.name)
    ) {
      this.editorError = 'Enter an evidence name and choose a PDF, PNG or JPEG up to 10 MB.';
      return;
    }
    const body = new FormData();
    body.append('name', this.evidenceName.trim());
    body.append('file', this.selectedFile);
    this.startSave();
    this.clients
      .uploadClientIdentifierDocument(this.editing.id, body)
      .subscribe({ next: () => this.saved(), error: (error) => this.failed(error) });
  }
  private startSave() {
    this.busy = true;
    this.editorError = '';
    this.dialogRef.disableClose = true;
  }
  private saved() {
    this.busy = false;
    this.dialogRef.close();
    this.refresh();
  }
  private failed(error: any) {
    this.busy = false;
    this.dialogRef.disableClose = false;
    this.uncertain = !error.status || error.status >= 500;
    this.editorError =
      formErrorMessage(error, 'Customers / Identifiers / Save identifier') + ' Your entries are retained.';
  }
  remove(row: any) {
    this.dialog
      .open(DeleteDialogComponent, { data: { deleteContext: `Identifier: ${row.documentKey}` } })
      .afterClosed()
      .subscribe((response) => {
        if (response?.delete) {
          this.clients.deleteClientIdentifier(this.clientId, row.id).subscribe({
            next: () => this.refresh(),
            error: () => (this.error = 'Identifier was not removed. Refresh to check its current state.'),
          });
        }
      });
  }
  evidenceLabel(document: any): string {
    const file = String(document.fileName || '').trim();
    let name = String(document.name || '').trim();
    if (file && name.startsWith(file)) {
      name = name
        .slice(file.length)
        .replace(/^[\s–—-]+/, '')
        .trim();
    }
    const description = String(document.description || '').trim();
    return [...new Set([file, name, description].filter(Boolean))].join(' – ') || 'Evidence document';
  }
  previewDocument(document: any): void {
    this.clients.downloadClientIdentificationDocument(document.parentEntityId, document.id).subscribe({
      next: (blob) =>
        this.dialog.open(DocumentPreviewComponent, {
          width: '900px',
          maxWidth: '94vw',
          data: { title: this.evidenceLabel(document), blob },
        }),
      error: () =>
        (this.error = 'Customers / Document preview: unable to load this file. Your saved record is unchanged.'),
    });
  }
  download(document: any) {
    this.clients.downloadClientIdentificationDocument(document.parentEntityId, document.id).subscribe({
      next: (blob) => {
        const url = URL.createObjectURL(blob);
        const link = window.document.createElement('a');
        link.href = url;
        link.download = document.fileName || document.name;
        link.click();
        setTimeout(() => URL.revokeObjectURL(url), 60000);
      },
      error: () => (this.error = 'Unable to download this evidence.'),
    });
  }
}
