import { Component, Input, OnDestroy, OnInit, ViewChild } from '@angular/core';
import { AbstractControl, UntypedFormArray, UntypedFormBuilder, UntypedFormGroup, Validators } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { Subject, Subscription } from 'rxjs';
import { takeUntil } from 'rxjs/operators';
import * as ClassicEditor from '@ckeditor/ckeditor5-build-classic';
import { AuthenticationService } from 'app/core/authentication/authentication.service';
import { SettingsService } from 'app/settings/settings.service';
import { TemplatesService } from './templates.service';
import { clientParameterLabels, loanParameterLabels, repaymentParameterLabels } from './template-parameter-labels';

@Component({
  selector: 'mifosx-template-editor',
  templateUrl: './template-editor.component.html',
  styleUrls: ['./_template-workspace.scss'],
})
export class TemplateEditorComponent implements OnInit, OnDestroy {
  @Input() mode: 'create' | 'edit' = 'create';
  @ViewChild('ckEditor') ckEditor: any;
  Editor = ClassicEditor;
  editorConfig = {
    toolbar: [
      'heading',
      '|',
      'bold',
      'italic',
      'link',
      'bulletedList',
      'numberedList',
      '|',
      'insertTable',
      'blockQuote',
      'undo',
      'redo',
    ],
  };
  form: UntypedFormGroup;
  options: any = { entities: [], types: [] };
  templateId = '';
  loading = false;
  pending = false;
  loadError = '';
  error = '';
  notice = '';
  preview = false;
  activeSection = 'content';
  parameterSearch = '';
  private loadingRequest: Subscription;
  private destroyed = new Subject<void>();
  constructor(
    private fb: UntypedFormBuilder,
    private route: ActivatedRoute,
    private router: Router,
    private service: TemplatesService,
    private settings: SettingsService,
    private auth: AuthenticationService,
  ) {}
  get canSave(): boolean {
    const permissions = this.auth.getCredentials()?.permissions || [];
    return (
      permissions.includes('ALL_FUNCTIONS') ||
      permissions.includes(this.mode === 'create' ? 'CREATE_TEMPLATE' : 'UPDATE_TEMPLATE')
    );
  }
  get mappers(): UntypedFormArray {
    return this.form.get('mappers') as UntypedFormArray;
  }
  get isSms(): boolean {
    return this.form?.get('type').value === 2;
  }
  get isEmail(): boolean {
    return this.form?.get('type').value === 1;
  }
  get parameterLabels(): string[] {
    if (this.isEmail && this.form?.get('entity').value === 2) {
      return ['{{contactName}}', '{{organisationName}}', '{{username}}', '{{temporaryPassword}}'].filter((label) =>
        label.toLowerCase().includes(this.parameterSearch.toLowerCase()),
      );
    }
    if (this.isEmail) {
      return [
        '{{display_name}}',
        '{{firstname}}',
        '{{middlename}}',
        '{{lastname}}',
        '{{loanId}}',
        '{{loanTransactionId}}',
      ].filter((label) => label.toLowerCase().includes(this.parameterSearch.toLowerCase()));
    }
    const labels =
      this.form?.get('entity').value === 0
        ? clientParameterLabels
        : [...loanParameterLabels, ...repaymentParameterLabels];
    return labels.filter((label) => label.toLowerCase().includes(this.parameterSearch.toLowerCase()));
  }
  ngOnInit(): void {
    this.route.paramMap.pipe(takeUntil(this.destroyed)).subscribe((params) => {
      this.templateId = params.get('id') || this.route.parent?.snapshot.paramMap.get('id') || '';
      this.load();
    });
  }
  load(): void {
    if (this.pending) {
      return;
    }
    this.loadingRequest?.unsubscribe();
    this.loading = true;
    this.loadError = '';
    this.error = '';
    this.form = null;
    if (this.mode === 'edit' && !this.templateId) {
      this.loading = false;
      this.loadError = 'The template reference is missing. Return to the template library.';
      return;
    }
    const request =
      this.mode === 'edit' ? this.service.getEditTemplateData(this.templateId) : this.service.getCreateTemplateData();
    this.loadingRequest = request.pipe(takeUntil(this.destroyed)).subscribe({
      next: (data) => {
        this.options = data;
        this.loading = false;
        const template = data.template || {};
        const entity = this.mode === 'edit' ? data.entities.find((item: any) => item.name === template.entity)?.id : 0;
        const type = this.mode === 'edit' ? data.types.find((item: any) => item.name === template.type)?.id : 0;
        const nonBlank = (control: AbstractControl) => (String(control.value || '').trim() ? null : { required: true });
        this.form = this.fb.group({
          entity: [entity, Validators.required],
          type: [type, Validators.required],
          name: [template.name || '', [nonBlank, Validators.maxLength(255)]],
          text: [template.text || '', Validators.required],
          mappers: this.fb.array([], (array) => {
            const keys = array.value.map((item: any) => String(item.mapperskey || '').trim());
            return new Set(keys).size === keys.length ? null : { duplicate: true };
          }),
        });
        (template.mappers || []).forEach((mapper: any) =>
          this.addMapper({ key: mapper.mapperkey, value: mapper.mappervalue }, true),
        );
        if (!this.mappers.length && this.mode === 'create') {
          this.addMapper(this.defaultMapper(entity), true);
        }
        this.form.markAsPristine();
      },
      error: () => {
        this.loading = false;
        this.loadError = 'Template options could not be loaded. Try again or return to the library.';
      },
    });
  }
  private defaultMapper(entity: number): { key: string; value: string } {
    const tenant = encodeURIComponent(this.settings.tenantIdentifier || '');
    return entity === 0
      ? { key: 'client', value: 'clients/{{clientId}}?tenantIdentifier=' + tenant }
      : { key: 'loan', value: 'loans/{{loanId}}?associations=all&tenantIdentifier=' + tenant };
  }
  entityChanged(): void {
    if (this.pending || !this.canSave) {
      return;
    }
    const mapper = this.defaultMapper(this.form.get('entity').value);
    const previous = this.defaultMapper(this.form.get('entity').value === 0 ? 1 : 0);
    if (
      this.mappers.length &&
      this.mappers.at(0).value.mapperskey === previous.key &&
      this.mappers.at(0).value.mappersvalue === previous.value
    ) {
      this.mappers.at(0).patchValue({ mapperskey: mapper.key, mappersvalue: mapper.value });
    }
    this.notice = 'Document content has been kept. Review its placeholders and data mappings for the selected entity.';
  }
  addMapper(value: { key: string; value: string } = { key: '', value: '' }, initializing: boolean = false): void {
    if (!initializing && (this.pending || !this.canSave)) {
      return;
    }
    const nonBlank = (control: AbstractControl) => (String(control.value || '').trim() ? null : { required: true });
    this.mappers.push(
      this.fb.group({
        mapperskey: [value.key, [nonBlank, Validators.maxLength(255)]],
        mappersvalue: [value.value, [nonBlank, Validators.maxLength(255)]],
      }),
    );
    if (!initializing) {
      this.form.markAsDirty();
    }
  }
  removeMapper(index: number): void {
    if (this.pending || !this.canSave || index < 0 || index >= this.mappers.length) {
      return;
    }
    this.mappers.removeAt(index);
    this.form.markAsDirty();
  }
  addText(label: string): void {
    if (this.pending || !this.canSave) {
      return;
    }
    const editor = this.ckEditor?.editorInstance;
    if (editor && !this.isSms) {
      editor.model.change((writer: any) =>
        writer.insertText(label, editor.model.document.selection.getFirstPosition()),
      );
      this.form.get('text').setValue(editor.getData());
    } else {
      this.form.get('text').setValue((this.form.get('text').value || '') + label);
    }
    this.form.markAsDirty();
  }
  cancel(): void {
    if (!this.pending) {
      this.router.navigateByUrl(this.mode === 'edit' ? '/templates/' + this.templateId : '/templates');
    }
  }
  submit(): void {
    if (!this.canSave || this.pending || this.loading || !this.form) {
      return;
    }
    this.form.markAllAsTouched();
    this.error = '';
    const value = this.form.getRawValue();
    const visibleText = String(value.text || '')
      .replace(/<[^>]*>/g, '')
      .replace(/&nbsp;|&#160;/g, ' ')
      .trim();
    if (this.form.invalid || !visibleText) {
      this.error = 'Complete the required fields, document content and unique data mappings before saving.';
      return;
    }
    if (!this.settings.tenantIdentifier) {
      this.error = 'Select your tenant by signing in again before saving.';
      return;
    }
    if (this.isSms && /<\/?[a-z][^>]*>/i.test(value.text)) {
      this.error = 'SMS templates use plain text. Remove HTML formatting before saving.';
      return;
    }
    const payload = {
      entity: value.entity,
      type: value.type,
      name: value.name.trim(),
      text: value.text,
      mappers: this.isEmail
        ? []
        : value.mappers.map((mapper: any, index: number) => ({
            mappersorder: index,
            mapperskey: mapper.mapperskey.trim(),
            mappersvalue: mapper.mappersvalue.trim(),
          })),
    };
    this.pending = true;
    const request =
      this.mode === 'edit'
        ? this.service.updateTemplate(payload, this.templateId)
        : this.service.createTemplate(payload);
    request.pipe(takeUntil(this.destroyed)).subscribe({
      next: (response) => {
        this.pending = false;
        const id = this.mode === 'edit' ? this.templateId : response?.resourceId;
        this.router.navigateByUrl(id ? '/templates/' + id : '/templates');
      },
      error: (response) => {
        this.pending = false;
        this.error =
          response?.status === 409
            ? 'A template with that name already exists. Choose a different name.'
            : 'The template could not be saved. Your content and mappings have been kept.';
      },
    });
  }
  ngOnDestroy(): void {
    this.loadingRequest?.unsubscribe();
    this.destroyed.next();
    this.destroyed.complete();
  }
}
