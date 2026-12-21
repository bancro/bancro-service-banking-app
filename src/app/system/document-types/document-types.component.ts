import { Component, OnInit, TemplateRef, ViewChild, ChangeDetectionStrategy } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { FormBuilder, Validators } from '@angular/forms';
import { MatDialog, MatDialogRef } from '@angular/material/dialog';

interface DocumentType {
  id: number;
  category: string;
  name: string;
  description: string;
  active: boolean;
  required: boolean;
  linkedPersonRequired: boolean;
  version: number;
}

@Component({
  selector: 'mifosx-document-types',
  templateUrl: './document-types.component.html',
  styleUrls: ['./document-types.component.scss'],
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: false,
})
export class DocumentTypesComponent implements OnInit {
  @ViewChild('editor') editor: TemplateRef<unknown>;
  types: DocumentType[] = [];
  categories = ['Customer Documents', 'Entity Documents', 'Customer Identifier', 'Entity Identifier'];
  filter = '';
  search = '';
  loading = false;
  saving = false;
  uncertain = false;
  error = '';
  saveError = '';
  notice = '';
  selected: DocumentType = null;
  dialogRef: MatDialogRef<unknown>;
  form = this.fb.group({
    category: ['Customer Documents', Validators.required],
    name: ['', [Validators.required, Validators.maxLength(100)]],
    description: ['', Validators.maxLength(500)],
    active: [true],
    required: [false],
    linkedPersonRequired: [false],
    reason: ['', [Validators.required, Validators.minLength(5), Validators.maxLength(500)]],
  });

  constructor(
    private http: HttpClient,
    private fb: FormBuilder,
    private dialog: MatDialog,
  ) {}

  ngOnInit() {
    this.load();
  }

  load() {
    this.loading = true;
    this.error = '';
    this.http.get<{ types: DocumentType[] }>('/bancro/document-types').subscribe({
      next: (response) => {
        this.types = response.types.map((type) => ({
          ...type,
          active: !!type.active,
          required: !!type.required,
          linkedPersonRequired: !!type.linkedPersonRequired,
        }));
        this.loading = false;
      },
      error: () => {
        this.loading = false;
        this.error = 'Document types could not be loaded. Please try again.';
      },
    });
  }

  get filtered() {
    const query = this.search.trim().toLowerCase();
    return this.types.filter(
      (type) =>
        (!this.filter || type.category === this.filter) &&
        `${type.name} ${type.description}`.toLowerCase().includes(query),
    );
  }

  get personType() {
    return this.form.controls.category.value.startsWith('Customer');
  }

  open(type: DocumentType = null) {
    this.selected = type;
    this.saveError = '';
    this.uncertain = false;
    this.form.reset({
      category: type?.category || this.filter || 'Customer Documents',
      name: type?.name || '',
      description: type?.description || '',
      active: type?.active ?? true,
      required: type?.required ?? false,
      linkedPersonRequired: type?.linkedPersonRequired ?? false,
      reason: '',
    });
    if (type) {
      this.form.controls.category.disable();
    } else {
      this.form.controls.category.enable();
    }
    this.dialogRef = this.dialog.open(this.editor, { width: '640px', maxWidth: '94vw', autoFocus: true });
  }

  categoryChanged() {
    if (!this.personType) {
      this.form.controls.linkedPersonRequired.setValue(false);
    }
  }

  save() {
    if (this.saving || this.uncertain) {
      return;
    }
    this.form.markAllAsTouched();
    const value = this.form.getRawValue();
    if (this.form.invalid || !value.name.trim() || value.reason.trim().length < 5) {
      this.saveError = 'Enter a name and a change reason of at least five characters.';
      return;
    }
    if (!value.active && (value.required || value.linkedPersonRequired)) {
      this.saveError = 'Required types must be active. Remove the requirement before retiring this type.';
      return;
    }
    this.saving = true;
    this.saveError = '';
    this.dialogRef.disableClose = true;
    const body = {
      ...value,
      name: value.name.trim(),
      reason: value.reason.trim(),
      version: this.selected?.version || 0,
    };
    const request = this.selected
      ? this.http.put(`/bancro/document-types/${this.selected.id}`, body)
      : this.http.post('/bancro/document-types', body);
    request.subscribe({
      next: () => {
        this.saving = false;
        this.dialogRef.close();
        this.notice = 'Document type saved.';
        this.load();
      },
      error: (error) => {
        this.saving = false;
        this.dialogRef.disableClose = false;
        this.uncertain = !error.status || error.status >= 500;
        const message =
          typeof error.error === 'string' && !error.error.includes('<') ? error.error : error.error?.message;
        this.saveError = this.uncertain
          ? 'The save result could not be confirmed. Close and refresh the register before trying again.'
          : message ||
            'The type could not be saved. Check the values; reload if another administrator changed this type.';
      },
    });
  }
}
