import { columnTypeData } from './column-type-data';
export interface DataTableField {
  name: string;
  type: string;
  length?: number;
  code?: string;
  mandatory: boolean;
  unique: boolean;
  indexed: boolean;
  originalName?: string;
}
export const systemFieldNames = [
  'id',
  'created_at',
  'updated_at',
  'client_id',
  'staff_id',
  'office_id',
  'loan_id',
  'group_id',
  'center_id',
  'savings_account_id',
  'savings_transaction_id',
  'savings_account_transaction_id',
  'product_loan_id',
  'savings_product_id',
  'share_product_id',
];
export function fieldType(value: string): string {
  const text = String(value || '').toUpperCase();
  if (text === 'INTEGER' || text === 'BIGINT') {
    return 'Number';
  }
  if (text === 'CODELOOKUP' || text === 'CODEVALUE') {
    return 'Dropdown';
  }
  return columnTypeData.find((t) => t.value.toUpperCase() === text)?.value || value || '';
}
export function validField(field: DataTableField, names: string[] = [], codes: any[] = []): boolean {
  const name = String(field?.name || '').trim();
  return (
    /^[A-Za-z][A-Za-z0-9 _-]{0,49}$/.test(name) &&
    !systemFieldNames.includes(name.toLowerCase()) &&
    !names.some((n) => n.trim().toLowerCase() === name.toLowerCase()) &&
    columnTypeData.some((t) => t.value === field.type) &&
    (field.type !== 'String' || (Number.isInteger(Number(field.length)) && Number(field.length) > 0)) &&
    (field.type !== 'Dropdown' || codes.some((c) => c.name === field.code)) &&
    [field.mandatory, field.unique, field.indexed].every((v) => typeof v === 'boolean')
  );
}
