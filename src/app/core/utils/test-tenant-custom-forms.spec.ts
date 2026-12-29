import { Datatables } from './datatables';
import { FormGroupService } from 'app/shared/form-dialog/form-group.service';
import { tenantCustomForms } from './test-tenant-custom-forms.fixture';

describe('Observed tenant custom-form mappings', () => {
  const tables = new Datatables({} as any, {} as any);
  const groups = new FormGroupService();
  for (const [name, columns] of Object.entries(tenantCustomForms)) {
    it(`${name}: validates and serializes configured fields using exact tenant names`, () => {
      const fields = tables.getFormfields(columns, [], {});
      const group = groups.createFormGroup(fields);
      for (const column of columns as any[]) {
        if (!column.validation) { continue; }
        const type = column.validation.type;
        const valid: Record<string, string> = {
          NUBAN: '0012345678',
          BVN: '00123456789',
          PHONE: '07083308455',
          EMAIL: 'synthetic@example.invalid',
          ISO_DATE: '2024-02-29',
        };
        const control = group.controls[column.columnName];
        control.setValue(type === 'ISO_DATE' ? '2026-02-29' : '!invalid!');
        expect(control.invalid).withContext(column.columnName).toBe(true);
        const value = type === 'CODE_TEXT' ? column.validation.options[0] : valid[type];
        control.setValue(value);
        expect(control.valid).withContext(column.columnName).toBe(true);
        expect(tables.serializeFormValues(columns, group.value, {})[column.columnName]).toBe(value);
      }
      expect(group.valid).toBe(true);
    });
  }
  it('preserves legacy Nationality and LGA while requiring configured choices for replacements', () => {
    const columns = tenantCustomForms['Personal Details'];
    const fields = tables.getFormfields(columns, [], {});
    for (const name of ['Nationality', 'LGA']) {
      const column = columns.find((c) => c.columnName === name);
      const field = fields.find((f) => f.controlName === name);
      tables.setExistingValue(field, column, 'Legacy unchanged');
      const group = groups.createFormGroup([field]);
      expect(group.value[name]).toBe('Legacy unchanged');
      expect(group.valid).toBe(true);
      group.controls[name].setValue('Unlisted replacement');
      expect(group.invalid).toBe(true);
      group.controls[name].setValue(name === 'Nationality' ? 'Nigerian' : 'Ikeja (Lagos)');
      expect(group.valid).toBe(true);
    }
  });
  it('provides all sourced nationality and state-qualified LGA choices without truncation', () => {
    const fields = tables.getFormfields(tenantCustomForms['Personal Details'], [], {});
    const nationality = fields.find((f) => f.controlName === 'Nationality');
    const lga = fields.find((f) => f.controlName === 'LGA');
    expect(nationality.options.data.length).toBe(225);
    expect(lga.options.data.length).toBe(774);
    expect(lga.options.data).toContain({ value: 'Ikeja (Lagos)' });
    expect(lga.options.data.every((o: any) => o.value.length <= 60)).toBe(true);
  });
  it('uses searchable choices for exact configured code names and all states', () => {
    const fields = tables.getFormfields(tenantCustomForms['Personal Details'], [], {});
    const state = fields.find((f) => f.controlName === 'State');
    expect(state.options.data.length).toBe(37);
    expect(state.options.data).toContain({ value: 'Lagos' });
    expect(fields.find((f) => f.controlName === 'Gender').options.data).toEqual([
      { value: 'Male' },
      { value: 'Female' },
    ]);
  });
});
