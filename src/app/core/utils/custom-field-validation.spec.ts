import { customFieldError } from './custom-field-validation';
import { Datatables } from './datatables';
import { FormGroupService } from 'app/shared/form-dialog/form-group.service';

describe('Configured custom form validation', () => {
  const tables = new Datatables({} as any, {} as any);
  const groups = new FormGroupService();
  const column = (type: string, options: string[] = []) => ({
    columnName: 'Tenant field',
    columnDisplayType: 'STRING',
    isColumnNullable: true,
    columnLength: 100,
    validation: { type, options, required: true },
  });
  for (const [type, valid, invalid] of [
    ['NUBAN', '0012345678', '123456789'],
    ['BVN', '00123456789', '123456789012'],
    ['EMAIL', 'customer@example.com', 'customer@'],
    ['PHONE', '+2347083308455', '2347083308455'],
    ['ISO_DATE', '2024-02-29', '2026-02-29'],
  ]) {
    it(`validates ${type} and preserves its exact string payload`, () => {
      const definition = column(type);
      const fields = tables.getFormfields([definition], [], {});
      const group = groups.createFormGroup(fields);
      expect(group.valid).toBe(false);
      group.controls['Tenant field'].setValue(invalid);
      expect(group.valid).toBe(false);
      group.controls['Tenant field'].setValue(valid);
      expect(group.valid).toBe(true);
      expect(tables.serializeFormValues([definition], group.value, {})['Tenant field']).toBe(valid);
    });
  }
  it('retains old invalid dates unchanged, but validates replacements', () => {
    const definition = column('ISO_DATE');
    const field = tables.getFormfields([definition], [], {})[0];
    tables.setExistingValue(field, definition, 'legacy date');
    expect(field.type).toBe('text');
    const group = groups.createFormGroup([field]);
    expect(group.valid).toBe(true);
    group.controls['Tenant field'].setValue('another bad date');
    expect(group.valid).toBe(false);
    group.controls['Tenant field'].setValue('2026-12-29');
    expect(group.valid).toBe(true);
  });
  it('shows an inactive existing choice without allowing arbitrary replacements', () => {
    const definition = column('CODE_TEXT', ['Active']);
    const field = tables.getFormfields([definition], [], {})[0];
    tables.setExistingValue(field, definition, 'Retired');
    expect(field.options.data).toEqual([{ value: 'Active' }, { value: 'Retired' }]);
    const group = groups.createFormGroup([field]);
    expect(group.valid).toBe(true);
    group.controls['Tenant field'].setValue('Unknown');
    expect(group.valid).toBe(false);
    group.controls['Tenant field'].setValue('Active');
    expect(group.valid).toBe(true);
    expect(customFieldError(definition.validation, 'Retired')).not.toBeNull();
  });
  it('keeps optional blanks and rejects impossible dates and malformed local phones', () => {
    expect(customFieldError({ type: 'BVN' }, '')).toBeNull();
    expect(customFieldError({ type: 'ISO_DATE' }, '2026-04-31')).not.toBeNull();
    expect(customFieldError({ type: 'PHONE' }, '07083308455')).toBeNull();
    expect(customFieldError({ type: 'PHONE' }, '0708 330 8455')).not.toBeNull();
  });
});
