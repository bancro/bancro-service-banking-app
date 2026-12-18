import { UntypedFormBuilder } from '@angular/forms';
import { of, Subject, throwError } from 'rxjs';
import { ViewBulkImportComponent } from './view-bulk-import.component';

describe('Guided import workspace', () => {
  let component: ViewBulkImportComponent;
  let api: any;
  const workbook = new File(['content'], 'customers.xlsx');
  beforeEach(() => {
    api = {
      getStaff: jasmine.createSpy('staff').and.returnValue(of([])),
      uploadImportDocument: jasmine.createSpy('upload').and.returnValue(new Subject<any>()),
      getImports: jasmine.createSpy('imports').and.returnValue(of([])),
    };
    const route: any = {
      snapshot: { params: { 'import-name': 'Clients' }, queryParamMap: { get: () => 'Person' } },
      data: of({ offices: [{ id: 1, name: 'Head Office' }], imports: [] }),
    };
    component = new ViewBulkImportComponent(route, new UntypedFormBuilder(), api);
    component.ngOnInit();
  });
  afterEach(() => component.ngOnDestroy());
  it('rejects empty, non-workbook and oversized files', () => {
    [
      new File([], 'empty.xlsx'),
      new File(['x'], 'photo.png'),
      new File([new Uint8Array(5 * 1024 * 1024 + 1)], 'big.xls'),
    ].forEach((file) => {
      component.onFileSelect({ target: { files: [file] } });
      expect(component.template).toBeNull();
      expect(component.error).toContain('5 MB');
    });
  });
  it('selects a dropped workbook and permits removal', () => {
    const preventDefault = jasmine.createSpy('preventDefault');
    component.onFileDrop({ preventDefault, dataTransfer: { files: [workbook] } } as any);
    expect(preventDefault).toHaveBeenCalled();
    expect(component.template).toBe(workbook);
    component.removeFile();
    expect(component.template).toBeNull();
  });
  it('uses the selected customer type, never the filename, and blocks duplicate uploads', () => {
    component.onFileSelect({ target: { files: [workbook] } });
    component.bulkImportForm.patchValue({ legalForm: 'Entity' });
    component.uploadTemplate();
    component.uploadTemplate();
    expect(api.uploadImportDocument).toHaveBeenCalledTimes(1);
    expect(api.uploadImportDocument.calls.mostRecent().args[2]).toBe('CLIENTS_ENTITY');
    component.removeFile();
    expect(component.template).toBe(workbook);
  });
  it('keeps the workbook on an upload error', () => {
    api.uploadImportDocument.and.returnValue(throwError(() => ({ status: 500 })));
    component.onFileSelect({ target: { files: [workbook] } });
    component.uploadTemplate();
    expect(component.template).toBe(workbook);
    expect(component.busy).toBe(false);
    expect(component.error).toBeTruthy();
  });
  it('requires a customer type before uploading', () => {
    component.bulkImportForm.patchValue({ legalForm: '' });
    component.template = workbook;
    component.uploadTemplate();
    expect(api.uploadImportDocument).not.toHaveBeenCalled();
  });
  it('clears a successful upload and refreshes the real history', () => {
    api.uploadImportDocument.and.returnValue(of({}));
    component.template = workbook;
    component.uploadTemplate();
    expect(component.template).toBeNull();
    expect(api.getImports).toHaveBeenCalled();
    expect(component.success).toContain('processing');
  });
  it('blocks concurrent refreshes and retains existing rows on error', () => {
    const refresh = new Subject<any>();
    api.getImports.and.returnValue(refresh);
    component.importsData = [{ name: 'existing.xlsx' }];
    component.setImports();
    component.refreshDocuments();
    component.refreshDocuments();
    expect(api.getImports).toHaveBeenCalledTimes(1);
    refresh.error({ status: 500 });
    expect(component.refreshing).toBe(false);
    expect(component.dataSource.data.length).toBe(1);
  });
});
