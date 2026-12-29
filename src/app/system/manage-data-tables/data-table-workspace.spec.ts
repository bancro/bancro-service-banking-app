import { fakeAsync, tick } from '@angular/core/testing';
import { BehaviorSubject, Subject } from 'rxjs';
import { DataTableWorkspaceDirective } from './data-table-workspace.directive';
import { CreateDataTableComponent } from './create-data-table/create-data-table.component';
import { EditDataTableComponent } from './edit-data-table/edit-data-table.component';
import { ViewDataTableComponent } from './view-data-table/view-data-table.component';
import { ManageDataTablesComponent } from './manage-data-tables.component';
import { fieldType, validField } from './data-table-fields';

describe('Custom data table workspace', () => {
  let c: DataTableWorkspaceDirective;
  let service: any;
  let dialog: any;
  let router: any;
  let wizard: any;
  let grants: string[];
  let route: BehaviorSubject<any>;
  let close: Subject<any>;
  let result: Subject<any>;
  const schema = {
    registeredTableName: 'Local Table',
    applicationTableName: 'm_client',
    entitySubType: 'Person',
    columnHeaderData: [
      { columnName: 'client_id', columnDisplayType: 'INTEGER' },
      {
        columnName: 'First',
        columnDisplayType: 'STRING',
        columnLength: 100,
        isColumnNullable: true,
        isColumnUnique: true,
        isColumnIndexed: true,
      },
      { columnName: 'created_at', columnDisplayType: 'DATETIME' },
    ],
  };
  const field = { name: 'Answer', type: 'String', length: 100, mandatory: false, unique: false, indexed: false };
  beforeEach(() => {
    grants = ['ALL_FUNCTIONS'];
    route = new BehaviorSubject({ dataTable: schema, dataTables: [schema], columnCodes: [{ name: 'Gender' }] });
    close = new Subject();
    result = new Subject();
    service = {};
    for (const key of ['createDataTable', 'updateDataTable', 'deleteDataTable', 'getDataTables', 'getDataTable']) {
      service[key] = jasmine.createSpy().and.returnValue(result);
    }
    dialog = { open: jasmine.createSpy().and.returnValue({ afterClosed: () => close, close: jasmine.createSpy() }) };
    router = { navigate: jasmine.createSpy() };
    wizard = {};
  });
  afterEach(() => c?.ngOnDestroy());
  function setup(mode: string = 'create') {
    const args: [any, any, any, any, any, any] = [
      { data: route },
      service,
      router,
      dialog,
      { getCredentials: () => ({ permissions: grants }) },
      wizard,
    ];
    if (mode === 'create') {
      route.next({ columnCodes: [{ name: 'Gender' }] });
    }
    c =
      mode === 'edit'
        ? new EditDataTableComponent(...args)
        : mode === 'view'
        ? new ViewDataTableComponent(...args)
        : mode === 'list'
        ? new ManageDataTablesComponent(...args)
        : new CreateDataTableComponent(...args);
    c.ngOnInit();
  }
  it('submits validation through the existing update command and retains it on failure', () => {
    setup('view');
    c.validationDraft = { columnName: 'First', type: 'NUBAN', required: true, code: '' };
    c.saveValidation();
    expect(service.updateDataTable).toHaveBeenCalledWith(
      { fieldRules: [{ columnName: 'First', type: 'NUBAN', required: true, code: '' }] },
      'Local Table',
    );
    result.error({ error: { errors: [{ defaultUserMessage: 'Field is too short.' }] } });
    expect(c.pending).toBe(false);
    expect(c.validationError).toBe('Field is too short.');
    expect(c.validationDraft.type).toBe('NUBAN');
  });
  it('blocks validation editing without permission and preserves native field definitions', () => {
    setup('view');
    expect(c.canConfigureValidation(schema.columnHeaderData[1])).toBe(true);
    expect(c.canConfigureValidation({ columnDisplayType: 'DATE' })).toBe(false);
    grants = ['READ_DATATABLE'];
    expect(c.canConfigureValidation(schema.columnHeaderData[1])).toBe(false);
    c.saveValidation();
    expect(service.updateDataTable).not.toHaveBeenCalled();
  });
  it('refuses a controlled text rule without a selected tenant code list', () => {
    setup('view');
    c.validationDraft = { columnName: 'First', type: 'CODE_TEXT', required: true, code: 'Missing' };
    c.saveValidation();
    expect(service.updateDataTable).not.toHaveBeenCalled();
    expect(c.validationError).toBe('Select an existing code list.');
  });
  function draft() {
    setup();
    c.draft = { datatableName: 'Local Table', apptableName: 'm_client', entitySubType: 'Person', multiRow: false };
    c.fields = [{ ...field }];
  }
  function confirm(action: string = 'save') {
    c.review({} as any, action);
    close.next(true);
  }
  it('requires a valid application and at least one field', () => {
    setup();
    expect(c.valid).toBe(false);
    draft();
    expect(c.valid).toBe(true);
    c.draft.apptableName = 'unknown';
    expect(c.valid).toBe(false);
  });
  it('prevents overlapping refreshes while recovering an uncertain response', () => {
    setup('view');
    c.uncertain = true;
    c.refresh();
    c.refresh();
    expect(service.getDataTable).toHaveBeenCalledTimes(1);
  });
  it('rejects unknown subtype and clears subtype when record changes', () => {
    draft();
    c.draft.entitySubType = 'Wrong';
    expect(c.valid).toBe(false);
    c.applicationChanged();
    expect(c.draft.entitySubType).toBe('');
    expect(c.valid).toBe(true);
  });
  it('supports all savings product subtypes', () => {
    draft();
    c.draft.apptableName = 'm_savings_product';
    for (const sub of ['Savings Product', 'Fixed Deposit', 'Recurring Deposit']) {
      c.draft.entitySubType = sub;
      expect(c.valid).toBe(true, sub);
    }
  });
  it('rejects invalid and oversized table names', () => {
    draft();
    for (const name of ['', ' ', '1Table', 'x'.repeat(51), 'Table/other']) {
      c.draft.datatableName = name;
      expect(c.valid).toBe(false, name);
    }
  });
  it('rejects duplicate field names independent of case and space', () => {
    draft();
    c.fields.push({ ...field, name: ' answer ' });
    expect(c.valid).toBe(false);
  });
  it('does not allow system identifiers as custom fields', () => {
    for (const name of ['id', 'client_id', 'created_at', 'updated_at']) {
      expect(validField({ ...field, name })).toBe(false, name);
    }
  });
  it('requires valid type string length and lookup code', () => {
    expect(validField({ ...field, type: 'Unknown' })).toBe(false);
    for (const length of [0, -1, 1.5]) {
      expect(validField({ ...field, length })).toBe(false);
    }
    expect(validField({ ...field, type: 'Dropdown', code: 'Missing' }, [], [{ name: 'Gender' }])).toBe(false);
    expect(validField({ ...field, type: 'Dropdown', code: 'Gender' }, [], [{ name: 'Gender' }])).toBe(true);
  });
  it('maps actual database types', () => {
    expect(fieldType('INTEGER')).toBe('Number');
    expect(fieldType('CODELOOKUP')).toBe('Dropdown');
    expect(fieldType('DATETIME')).toBe('Datetime');
  });
  it('retains encoded lookup association when renaming a dropdown', () => {
    setup('edit');
    c.fields = [
      {
        name: 'Category',
        originalName: 'Gender_cd_Category',
        type: 'Dropdown',
        code: 'Gender',
        mandatory: false,
        unique: false,
        indexed: false,
      },
    ];
    c.originalFields = c.fields.map((f) => ({ ...f }));
    expect(c.payload()).toEqual({});
    c.fields[0].name = 'Selection';
    expect(c.payload()).toEqual({
      apptableName: 'm_client',
      entitySubType: 'Person',
      changeColumns: [{ name: 'Gender_cd_Category', newName: 'Gender_cd_Selection' }],
    });
  });
  it('never shifts or mutates resolver columns', () => {
    setup('edit');
    expect(schema.columnHeaderData.length).toBe(3);
    expect(c.fields.length).toBe(1);
    c.fields[0].name = 'Renamed';
    expect(schema.columnHeaderData[1].columnName).toBe('First');
  });
  it('retains original flags and type when renaming an existing field', () => {
    setup('edit');
    c.editField(0);
    close.next({ ...field, name: 'Renamed', originalName: 'First' });
    expect(c.fields[0].unique).toBe(true);
    expect(c.fields[0].indexed).toBe(true);
    expect(c.fields[0].type).toBe('String');
  });
  it('serialises only actual renames using original name across repeated edits', () => {
    setup('edit');
    c.fields[0].name = 'Second';
    c.fields[0].name = 'Third';
    expect(c.payload()).toEqual({
      apptableName: 'm_client',
      entitySubType: 'Person',
      changeColumns: [{ name: 'First', newName: 'Third' }],
    });
  });
  it('added then removed draft field sends no dropped column', () => {
    setup('edit');
    c.fields.push({ ...field });
    c.fields.pop();
    expect(c.payload()).toEqual({});
  });
  it('renamed then removed field drops the original identifier', () => {
    setup('edit');
    c.fields[0].name = 'Other';
    c.fields = [];
    expect(c.payload()).toEqual({
      apptableName: 'm_client',
      entitySubType: 'Person',
      dropColumns: [{ name: 'First' }],
    });
  });
  it('retains new-field constraints in final payload', () => {
    setup('edit');
    c.fields.push({ ...field, mandatory: true, unique: true, indexed: true });
    expect(c.payload().addColumns[0]).toEqual({ ...field, mandatory: true, unique: true, indexed: true });
  });
  it('does not retain irrelevant length and code in payload', () => {
    draft();
    c.fields = [{ ...field, type: 'Boolean', code: 'Gender' }];
    expect(c.payload().columns[0].length).toBeUndefined();
    expect(c.payload().columns[0].code).toBeUndefined();
  });
  it('popup Cancel does not change fields', () => {
    draft();
    c.editField();
    close.next(undefined);
    expect(c.fields.length).toBe(1);
    expect(c.editable).toBe(true);
  });
  it('cannot accept duplicate popup result', () => {
    draft();
    c.editField();
    close.next({ ...field });
    expect(c.fields.length).toBe(1);
    expect(c.error).toContain('Check');
  });
  it('rechecks permission after field popup', () => {
    draft();
    c.editField();
    grants = [];
    close.next({ ...field, name: 'Other' });
    expect(c.fields.length).toBe(1);
  });
  it('field removal requires review and respects Cancel', () => {
    draft();
    c.removeField(0, {} as any);
    close.next(false);
    expect(c.fields.length).toBe(1);
  });
  it('removes only the reviewed field from draft', () => {
    draft();
    c.removeField(0, {} as any);
    close.next(true);
    expect(c.fields.length).toBe(0);
    expect(service.updateDataTable).not.toHaveBeenCalled();
  });
  it('restricts 100-field limit', () => {
    draft();
    c.fields = Array.from({ length: 100 }, (_, i) => ({ ...field, name: 'Field' + i }));
    c.editField();
    expect(dialog.open).not.toHaveBeenCalled();
  });
  it('blocks direct edits of immutable registration', () => {
    setup('edit');
    c.draft.apptableName = 'm_office';
    expect(c.valid).toBe(false);
  });
  it('blocks unchanged edits', () => {
    setup('edit');
    confirm();
    expect(service.updateDataTable).not.toHaveBeenCalled();
  });
  it('save Cancel keeps draft editable', () => {
    draft();
    c.review({} as any);
    close.next(false);
    expect(service.createDataTable).not.toHaveBeenCalled();
    expect(c.editable).toBe(true);
  });
  it('rechecks reviewed draft and permission', () => {
    draft();
    c.review({} as any);
    c.fields[0].name = 'Changed';
    close.next(true);
    expect(service.createDataTable).not.toHaveBeenCalled();
  });
  it('denies a save if permission is lost after review', () => {
    draft();
    c.review({} as any);
    grants = [];
    close.next(true);
    expect(service.createDataTable).not.toHaveBeenCalled();
  });
  it('submits only once while pending', () => {
    draft();
    confirm();
    confirm();
    expect(service.createDataTable).toHaveBeenCalledTimes(1);
    c.cancel();
    expect(router.navigate).not.toHaveBeenCalled();
  });
  it('handles confirmed resource identifier', () => {
    draft();
    confirm();
    result.next({ resourceIdentifier: 'Local Table' });
    expect(router.navigate).toHaveBeenCalledWith(['/system/data-tables', 'Local Table']);
  });
  it('does not call approval-only response a saved table', () => {
    draft();
    confirm();
    result.next({ commandId: 9 });
    result.complete();
    expect(router.navigate).not.toHaveBeenCalled();
    expect(c.notice).toContain('approval');
  });
  it('rejects retry after uncertain result', () => {
    draft();
    confirm();
    result.error({ status: 0 });
    confirm();
    expect(c.uncertain).toBe(true);
    expect(service.createDataTable).toHaveBeenCalledTimes(1);
  });
  it('retains rejected fields for correction', () => {
    draft();
    confirm();
    result.error({ status: 400 });
    expect(c.editable).toBe(true);
    expect(c.fields[0].name).toBe('Answer');
  });
  it('handles timeout without repeating DDL', fakeAsync(() => {
    draft();
    confirm();
    tick(60001);
    expect(c.uncertain).toBe(true);
    expect(c.pending).toBe(false);
  }));
  it('delete Cancel does not send a request', () => {
    setup('view');
    c.review({} as any, 'delete');
    close.next(false);
    expect(service.deleteDataTable).not.toHaveBeenCalled();
  });
  it('rechecks delete permission', () => {
    setup('view');
    c.review({} as any, 'delete');
    grants = [];
    close.next(true);
    expect(service.deleteDataTable).not.toHaveBeenCalled();
  });
  it('deletes only the named reviewed table', () => {
    setup('view');
    confirm('delete');
    expect(service.deleteDataTable).toHaveBeenCalledWith('Local Table');
  });
  it('preserves guided setup without the wrong organization route', () => {
    draft();
    wizard.showDatatablesForm = true;
    confirm();
    result.next({ resourceIdentifier: 'Local Table' });
    result.complete();
    expect(c.guideSaved).toBe(true);
    expect(router.navigate).not.toHaveBeenCalled();
    c.createAnother();
    expect(c.fields.length).toBe(0);
    expect(c.notice).toBe('');
    c.guideNext();
    expect(wizard.showSystemCodes).toBe(true);
    expect(router.navigate).toHaveBeenCalledWith(['/system']);
  });
  it('filters and resets directory pages', () => {
    setup('list');
    c.rows = Array.from({ length: 22 }, (_, i) => ({ ...schema, registeredTableName: 'Table ' + i }));
    c.move(2);
    expect(c.visibleRows.length).toBe(2);
    c.query = 'Table 21';
    c.filter();
    expect(c.filtered.length).toBe(1);
    expect(c.page).toBe(0);
  });
  it('Cancel returns to directory without changes', () => {
    draft();
    c.cancel();
    expect(router.navigate).toHaveBeenCalledWith(['/system/data-tables']);
  });
  it('cleans up subscriptions', () => {
    draft();
    confirm();
    c.ngOnDestroy();
    expect(result.observers.length).toBe(0);
    expect(route.observers.length).toBe(0);
  });
});
