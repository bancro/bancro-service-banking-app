import { CommonModule } from '@angular/common';
import { Component, forwardRef, Input, NO_ERRORS_SCHEMA, ChangeDetectionStrategy } from '@angular/core';
import { TestBed, ComponentFixture } from '@angular/core/testing';
import { ControlValueAccessor, NG_VALUE_ACCESSOR } from '@angular/forms';
import { ActivatedRoute, convertToParamMap, Router } from '@angular/router';
import { MatDialog } from '@angular/material/dialog';
import { of, Subject, throwError } from 'rxjs';
import { AuthenticationService } from 'app/core/authentication/authentication.service';
import { SettingsService } from 'app/settings/settings.service';
import { TemplatesService } from './templates.service';
import { TemplateEditorComponent } from './template-editor.component';
import { TemplatesComponent } from './templates.component';
import { ViewTemplateComponent } from './view-template/view-template.component';
@Component({
  selector: 'mifosx-rich-text-editor',
  template: '<textarea [value]="value" [disabled]="disabled" (input)="onChange($any($event.target).value)"></textarea>',
  providers: [{ provide: NG_VALUE_ACCESSOR, useExisting: forwardRef(() => EditorStubComponent), multi: true }],
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: false,
})
class EditorStubComponent implements ControlValueAccessor {
  @Input() config: any;
  @Input() disabled = false;
  value = '';
  onChange = (_value: string) => {};
  insertText(text: string): void {
    this.value += text;
    this.onChange(this.value);
  }
  writeValue(value: string): void {
    this.value = value;
  }
  registerOnChange(fn: any): void {
    this.onChange = fn;
  }
  registerOnTouched(_fn: any): void {}
  setDisabledState(disabled: boolean): void {
    this.disabled = disabled;
  }
}
describe('Templates workspace flows', () => {
  let service: any;
  let router: any;
  let auth: any;
  let settings: any;
  let dialog: any;
  let save: Subject<any>;
  let confirm: Subject<any>;
  let permissions: string[];
  let fixture: ComponentFixture<any>;
  const options = {
    entities: [
      { id: 0, name: 'client' },
      { id: 1, name: 'loan' },
    ],
    types: [
      { id: 0, name: 'Document' },
      { id: 2, name: 'SMS' },
    ],
  };
  const saved = {
    id: 7,
    name: 'Welcome',
    entity: 'client',
    type: 'Document',
    text: '<h2>Welcome {{client.displayName}}</h2>',
    mappers: [
      { mapperorder: 0, mapperkey: 'client', mappervalue: 'clients/{{clientId}}?tenantIdentifier=bancro-local' },
    ],
  };
  beforeEach(async () => {
    save = new Subject();
    confirm = new Subject();
    permissions = ['ALL_FUNCTIONS'];
    service = {
      getCreateTemplateData: jasmine.createSpy().and.returnValue(of(options)),
      getEditTemplateData: jasmine.createSpy().and.returnValue(of({ ...options, template: saved })),
      getTemplates: jasmine.createSpy().and.returnValue(of([])),
      getTemplate: jasmine.createSpy().and.returnValue(of(saved)),
      createTemplate: jasmine.createSpy().and.returnValue(save),
      updateTemplate: jasmine.createSpy().and.returnValue(save),
      deleteTemplate: jasmine.createSpy().and.returnValue(save),
    };
    router = {
      navigateByUrl: jasmine.createSpy(),
      navigate: jasmine.createSpy(),
      createUrlTree: jasmine.createSpy().and.returnValue({}),
      serializeUrl: () => '',
      events: of(),
    };
    auth = { getCredentials: () => ({ permissions }) };
    settings = { tenantIdentifier: 'bancro-local' };
    dialog = { open: jasmine.createSpy().and.returnValue({ afterClosed: () => confirm }) };
    await TestBed.configureTestingModule({
      imports: [CommonModule],
      declarations: [TemplateEditorComponent, TemplatesComponent, ViewTemplateComponent, EditorStubComponent],
      providers: [
        { provide: TemplatesService, useValue: service },
        { provide: SettingsService, useValue: settings },
        { provide: AuthenticationService, useValue: auth },
        {
          provide: ActivatedRoute,
          useValue: {
            paramMap: of(convertToParamMap({ id: '7' })),
            snapshot: { paramMap: convertToParamMap({ id: '7' }) },
          },
        },
        { provide: MatDialog, useValue: dialog },
      ],
      schemas: [NO_ERRORS_SCHEMA],
    }).compileComponents();
    const actualRouter = TestBed.inject(Router);
    spyOn(actualRouter, 'navigateByUrl').and.stub();
    spyOn(actualRouter, 'navigate').and.stub();
    router = actualRouter;
  });
  afterEach(() => fixture?.destroy());
  function editor(mode: 'create' | 'edit' = 'create'): TemplateEditorComponent {
    fixture = TestBed.createComponent(TemplateEditorComponent);
    fixture.componentInstance.mode = mode;
    fixture.detectChanges();
    return fixture.componentInstance;
  }
  function valid(c: TemplateEditorComponent): void {
    c.form.patchValue({ name: '  Welcome letter  ', text: '<h2>Hello</h2><p>Your account is ready.</p>' });
  }
  function library(): TemplatesComponent {
    fixture = TestBed.createComponent(TemplatesComponent);
    fixture.detectChanges();
    return fixture.componentInstance;
  }
  function view(): ViewTemplateComponent {
    fixture = TestBed.createComponent(ViewTemplateComponent);
    fixture.detectChanges();
    return fixture.componentInstance;
  }
  it('renders native fields, numbered icon sections and the signed-in tenant mapping', () => {
    const c = editor();
    expect(c.form.value.entity).toBe(0);
    expect(c.mappers.at(0).value.mappersvalue).toContain('tenantIdentifier=bancro-local');
    expect(fixture.nativeElement.querySelectorAll('.template-tabs button').length).toBe(3);
    expect(fixture.nativeElement.querySelectorAll('.template-tabs mifosx-bancro-icon').length).toBe(3);
    expect(fixture.nativeElement.querySelector('mat-form-field')).toBeNull();
  });
  it('does not submit incomplete content or HTML containing only spaces', () => {
    const c = editor();
    c.submit();
    valid(c);
    c.form.patchValue({ text: '<p>&nbsp;</p>' });
    c.submit();
    expect(service.createTemplate).not.toHaveBeenCalled();
    expect(c.error).toContain('content');
  });
  it('keeps document content when changing entity and updates only the default mapping', () => {
    const c = editor();
    valid(c);
    const text = c.form.value.text;
    c.form.patchValue({ entity: 1 });
    c.entityChanged();
    expect(c.form.value.text).toBe(text);
    expect(c.mappers.at(0).value.mapperskey).toBe('loan');
    expect(c.mappers.at(0).value.mappersvalue).toContain('loans/{{loanId}}');
  });
  it('preserves a customized data source when the entity changes', () => {
    const c = editor();
    c.mappers.at(0).patchValue({ mappersvalue: 'custom-source' });
    c.form.patchValue({ entity: 1 });
    c.entityChanged();
    expect(c.mappers.at(0).value.mappersvalue).toBe('custom-source');
  });
  it('blocks duplicate mapping keys including surrounding spaces', () => {
    const c = editor();
    valid(c);
    c.addMapper({ key: ' client ', value: 'clients/1' });
    c.submit();
    expect(c.mappers.hasError('duplicate')).toBe(true);
    expect(service.createTemplate).not.toHaveBeenCalled();
  });
  it('renumbers mappings and trims values in the API request', () => {
    const c = editor();
    valid(c);
    c.addMapper({ key: ' extra ', value: ' clients/1 ' });
    c.removeMapper(0);
    c.submit();
    expect(service.createTemplate.calls.mostRecent().args[0]).toEqual(
      jasmine.objectContaining({
        entity: 0,
        type: 0,
        name: 'Welcome letter',
        mappers: [{ mappersorder: 0, mapperskey: 'extra', mappersvalue: 'clients/1' }],
      }),
    );
  });
  it('prevents duplicate saves and cancellation while a save is pending', () => {
    const c = editor();
    valid(c);
    c.submit();
    c.submit();
    c.cancel();
    expect(service.createTemplate).toHaveBeenCalledTimes(1);
    expect(router.navigateByUrl).not.toHaveBeenCalled();
    save.next({ resourceId: 22 });
    expect(router.navigateByUrl).toHaveBeenCalledWith('/templates/22');
  });
  it('keeps edited content after a save error and permits retry', () => {
    const c = editor();
    valid(c);
    const text = c.form.value.text;
    c.submit();
    save.error({ status: 500 });
    expect(c.pending).toBe(false);
    expect(c.form.value.text).toBe(text);
    expect(c.error).toContain('kept');
    service.createTemplate.and.returnValue(of({ resourceId: 23 }));
    c.submit();
    expect(router.navigateByUrl).toHaveBeenCalledWith('/templates/23');
  });
  it('explains duplicate names without losing the draft', () => {
    const c = editor();
    valid(c);
    c.submit();
    save.error({ status: 409 });
    expect(c.error).toContain('name already exists');
    expect(c.form.value.name).toContain('Welcome');
  });
  it('requires a signed-in tenant before saving', () => {
    const c = editor();
    valid(c);
    settings.tenantIdentifier = '';
    c.submit();
    expect(service.createTemplate).not.toHaveBeenCalled();
    expect(c.error).toContain('tenant');
  });
  it('blocks create without permission even if called directly', () => {
    const c = editor();
    valid(c);
    permissions = ['READ_TEMPLATE'];
    c.submit();
    expect(service.createTemplate).not.toHaveBeenCalled();
    fixture.detectChanges();
    expect(fixture.nativeElement.querySelector('button[type=submit]')).toBeNull();
  });
  it('loads existing content and updates the selected template', () => {
    const c = editor('edit');
    expect(c.form.value.text).toBe(saved.text);
    expect(c.form.value.entity).toBe(0);
    expect(c.form.value.type).toBe(0);
    c.submit();
    expect(service.updateTemplate).toHaveBeenCalledWith(
      jasmine.objectContaining({ name: 'Welcome', text: saved.text }),
      '7',
    );
    save.next({ resourceId: 7 });
    expect(router.navigateByUrl).toHaveBeenCalledWith('/templates/7');
  });
  it('preserves intentionally empty mappings on an existing static template', () => {
    service.getEditTemplateData.and.returnValue(of({ ...options, template: { ...saved, mappers: [] } }));
    const c = editor('edit');
    expect(c.mappers.length).toBe(0);
  });
  it('cancels an edit without sending a write', () => {
    const c = editor('edit');
    c.form.patchValue({ name: 'Unsaved' });
    c.cancel();
    expect(service.updateTemplate).not.toHaveBeenCalled();
    expect(router.navigateByUrl).toHaveBeenCalledWith('/templates/7');
  });
  it('uses a plain text editor for SMS and rejects HTML SMS content', () => {
    const c = editor();
    valid(c);
    c.form.patchValue({ type: 2 });
    fixture.detectChanges();
    expect(fixture.nativeElement.querySelector('#sms-body')).toBeTruthy();
    c.submit();
    expect(service.createTemplate).not.toHaveBeenCalled();
    c.form.patchValue({ text: 'Hello {{client.displayName}}' });
    c.submit();
    expect(service.createTemplate).toHaveBeenCalledTimes(1);
  });
  it('adds a placeholder without discarding existing text', () => {
    const c = editor();
    c.form.patchValue({ type: 2, text: 'Hello ' });
    c.addText('{{client.displayName}}');
    expect(c.form.value.text).toBe('Hello {{client.displayName}}');
  });
  it('provides a retry state when options fail to load', () => {
    service.getCreateTemplateData.and.returnValue(throwError({ status: 503 }));
    const c = editor();
    expect(c.loading).toBe(false);
    expect(c.loadError).toContain('could not be loaded');
    service.getCreateTemplateData.and.returnValue(of(options));
    c.load();
    expect(c.form).toBeTruthy();
    expect(c.loadError).toBe('');
  });
  it('renders a sanitized layout preview without executing supplied HTML', () => {
    const c = editor();
    c.form.patchValue({ text: '<h2>Welcome</h2><img src="x" onerror="alert(1)"><script>alert(1)</script>' });
    c.activeSection = 'preview';
    fixture.detectChanges();
    const preview = fixture.nativeElement.querySelector('.template-paper');
    expect(preview.querySelector('h2').textContent).toBe('Welcome');
    expect(preview.querySelector('script')).toBeNull();
    expect(preview.querySelector('img').getAttribute('onerror')).toBeNull();
  });
  it('paginates the library and resets to the first page when filtering', () => {
    service.getTemplates.and.returnValue(
      of(
        Array.from({ length: 25 }, (_, i) => ({
          id: i + 1,
          name: 'Template ' + String(i).padStart(2, '0'),
          entity: 'client',
          type: 'Document',
        })),
      ),
    );
    const c = library();
    c.page({ pageIndex: 2, pageSize: 10 });
    expect(c.rows.length).toBe(5);
    c.applyFilter('Template 24');
    expect(c.pageIndex).toBe(0);
    expect(c.rows[0].id).toBe(25);
    c.reset();
    expect(c.filtered.length).toBe(25);
  });
  it('combines entity and format filters, and sorts without mutating the API list', () => {
    const data = [
      { id: 1, name: 'Z', entity: 'loan', type: 'SMS' },
      { id: 2, name: 'A', entity: 'client', type: 'Document' },
    ];
    service.getTemplates.and.returnValue(of(data));
    const c = library();
    expect(c.rows[0].name).toBe('A');
    c.entity = 'loan';
    c.type = 'SMS';
    expect(c.filtered.length).toBe(1);
    expect(data[0].name).toBe('Z');
    c.reset();
    c.sort();
    expect(c.rows[0].name).toBe('Z');
  });
  it('shows a load error instead of an empty-success table', () => {
    service.getTemplates.and.returnValue(throwError({ status: 500 }));
    const c = library();
    expect(c.error).toContain('could not be loaded');
    expect(fixture.nativeElement.querySelector('table')).toBeNull();
  });
  it('hides create for a read-only library user', () => {
    permissions = ['READ_TEMPLATE'];
    const c = library();
    expect(c.canCreate).toBe(false);
    expect(fixture.nativeElement.querySelector('.bc-page-header .bc-button-primary')).toBeNull();
  });
  it('loads the requested preview and handles a dismissed delete dialog safely', () => {
    const c = view();
    c.delete();
    confirm.next(undefined);
    expect(c.confirming).toBe(false);
    expect(service.deleteTemplate).not.toHaveBeenCalled();
    expect(c.templateData.name).toBe('Welcome');
  });
  it('rechecks delete permission after confirmation', () => {
    const c = view();
    c.delete();
    permissions = ['READ_TEMPLATE'];
    confirm.next({ delete: true });
    expect(service.deleteTemplate).not.toHaveBeenCalled();
  });
  it('prevents duplicate delete dialogs and duplicate deletion requests', () => {
    const c = view();
    c.delete();
    c.delete();
    expect(dialog.open).toHaveBeenCalledTimes(1);
    confirm.next({ delete: true });
    c.delete();
    expect(service.deleteTemplate).toHaveBeenCalledTimes(1);
    save.next({});
    expect(router.navigate).toHaveBeenCalledWith(['/templates']);
  });
  it('retains the template if deletion fails', () => {
    const c = view();
    c.delete();
    confirm.next({ delete: true });
    save.error({ status: 409 });
    expect(c.pending).toBe(false);
    expect(c.templateData.id).toBe(7);
    expect(c.error).toContain('could not be deleted');
    expect(router.navigate).not.toHaveBeenCalled();
  });
  it('does not offer a stale preview after a load failure', () => {
    const c = view();
    service.getTemplate.and.returnValue(throwError({ status: 404 }));
    c.load();
    expect(c.templateData).toBeNull();
    expect(c.error).toContain('could not be loaded');
  });
});
