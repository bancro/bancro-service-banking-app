import { customFieldError } from './custom-field-validation';
import { Injectable } from '@angular/core';
import { SettingsService } from 'app/settings/settings.service';
import { DatepickerBase } from 'app/shared/form-dialog/formfield/model/datepicker-base';
import { DateTimepickerBase } from 'app/shared/form-dialog/formfield/model/datetimepicker-base';
import { InputBase } from 'app/shared/form-dialog/formfield/model/input-base';
import { SelectBase } from 'app/shared/form-dialog/formfield/model/select-base';
import { TextareaBase } from 'app/shared/form-dialog/formfield/model/textarea-base';
import { Dates } from './dates';

@Injectable({ providedIn: 'root' })
export class Datatables {
  systemFields: string[] = ['id', 'created_at', 'updated_at'];
  entitiesIdFields: string[] = [
    'client_id',
    'staff_id',
    'savings_account_id',
    'savings_transaction_id',
    'loan_id',
    'group_id',
    'center_id',
    'office_id',
    'product_loan_id',
    'savings_product_id',
    'share_product_id',
  ];
  constructor(
    private dateUtils: Dates,
    private settingsService: SettingsService,
  ) {}

  public getFormfields(columns: any[], dateTransformColumns: string[], payload: any): any[] {
    return columns.map((column) => {
      const common = {
        controlName: column.columnName,
        label: this.getName(column.columnName),
        value: '',
        required: !column.isColumnNullable,
        maxLength: column.columnLength || undefined,
        validation: column.validation,
      };
      if (column.validation?.type === 'CODE_TEXT') {
        return new SelectBase({
          ...common,
          options: {
            label: 'value',
            value: 'value',
            data: (column.validation.options || []).map((value: string) => ({ value })),
          },
          hint: 'Select an active configured option.',
        });
      }
      if (column.validation) {
        const type = column.validation.type;
        return new InputBase({
          ...common,
          type: type === 'ISO_DATE' ? 'date' : 'text',
          inputMode: ['BVN', 'NUBAN'].includes(type)
            ? 'numeric'
            : type === 'PHONE'
            ? 'tel'
            : type === 'EMAIL'
            ? 'email'
            : undefined,
          hint:
            type === 'NUBAN'
              ? '10-digit account number; leading zeroes are retained.'
              : type === 'BVN'
              ? '11-digit BVN; leading zeroes are retained.'
              : type === 'ISO_DATE'
              ? 'Choose a valid date.'
              : undefined,
        });
      }
      switch (column.columnDisplayType) {
        case 'INTEGER':
          return new InputBase({
            ...common,
            type: 'text',
            maxLength: undefined,
            inputMode: 'numeric',
            numericType: 'integer',
            hint: 'Enter a whole number.',
          });
        case 'DECIMAL':
          return new InputBase({
            ...common,
            type: 'text',
            maxLength: undefined,
            inputMode: 'decimal',
            numericType: 'decimal',
            hint: 'Use a dot for decimal values.',
          });
        case 'TEXT':
          return new TextareaBase({ ...common, hint: 'Enter the full details. Line breaks are preserved.' });
        case 'BOOLEAN':
          return new SelectBase({
            ...common,
            options: {
              label: 'value',
              value: 'id',
              data: [
                { id: true, value: 'Yes' },
                { id: false, value: 'No' },
              ],
            },
          });
        case 'CODEVALUE':
          return new SelectBase({
            ...common,
            options: { label: 'value', value: 'value', data: column.columnValues || [] },
          });
        case 'CODELOOKUP':
          return new SelectBase({
            ...common,
            options: { label: 'value', value: 'id', data: column.columnValues || [] },
            hint: 'Select an available option.',
          });
        case 'DATE':
          dateTransformColumns.push(column.columnName);
          payload.dateFormat = Dates.DEFAULT_DATEFORMAT;
          return new DatepickerBase({ ...common, hint: 'Choose a date.' });
        case 'DATETIME':
          dateTransformColumns.push(column.columnName);
          payload.dateTimeFormat = 'yyyy-MM-dd HH:mm:ss';
          return new DateTimepickerBase({ ...common, hint: 'Choose a date and time.' });
        case 'TIME':
          return new InputBase({ ...common, type: 'time', step: '1' });
        default:
          return new InputBase({ ...common, type: 'text' });
      }
    });
  }
  public setExistingValue(field: any, column: any, value: any): void {
    field.value = this.valueForForm(column, value);
    field.preserveExistingValue = true;
    if (field.validation && customFieldError(field.validation, field.value)) {
      field.hint = 'Existing value retained. If you change it, use the configured format or an active option.';
      if (field.validation.type === 'ISO_DATE') { field.type = 'text'; }
      if (
        field.validation.type === 'CODE_TEXT' &&
        field.value &&
        !field.options.data.some((v: any) => v.value === field.value)
      ) {
        field.options.data.push({ value: field.value });
      }
    }
  }
  public serializeFormValues(columns: any[], values: any, base: any): any {
    const output = { ...base, locale: 'en' };
    columns.forEach((column) => {
      const raw = Object.prototype.hasOwnProperty.call(values, column.columnName)
        ? values[column.columnName]
        : values[this.getInputName(column)];
      const empty = raw === '' || raw === undefined || raw === null;
      if (empty) {
        output[column.columnName] = null;
        return;
      }
      if (column.columnDisplayType === 'DATE') {
        output[column.columnName] = this.dateUtils.formatDate(raw, Dates.DEFAULT_DATEFORMAT);
        output.dateFormat = Dates.DEFAULT_DATEFORMAT;
      } else if (column.columnDisplayType === 'DATETIME') {
        output[column.columnName] = this.dateUtils.formatDate(raw, 'yyyy-MM-dd HH:mm:ss');
        output.dateTimeFormat = 'yyyy-MM-dd HH:mm:ss';
      } else if (this.isNumeric(column.columnDisplayType)) {
        output[column.columnName] = String(raw);
      } else {
        output[column.columnName] = raw;
      }
    });
    return output;
  }
  public valueForForm(column: any, value: any): any {
    if (value === null || value === undefined) {
      return '';
    }
    if (column.columnDisplayType === 'DATE') {
      return this.dateUtils.parseDate(value);
    }
    if (column.columnDisplayType === 'DATETIME') {
      return this.dateUtils.parseDatetime(value);
    }
    if (column.columnDisplayType === 'BOOLEAN') {
      if (value === true || value === 'true' || value === 1 || value === '1') {
        return true;
      }
      if (value === false || value === 'false' || value === 0 || value === '0') {
        return false;
      }
      return '';
    }
    if (column.columnDisplayType === 'CODELOOKUP') {
      return value === '' ? '' : Number(value);
    }
    return value;
  }
  public isEntityId(name: string): boolean {
    return this.entitiesIdFields.includes(name);
  }
  public isSystemColumn(name: string): boolean {
    return this.systemFields.includes(name) || this.isEntityId(name);
  }
  public filterSystemColumns(headers: any[]): any[] {
    return (headers || [])
      .map((column, idx) => ({ ...column, idx }))
      .filter((column) => !column.isColumnPrimaryKey && !this.isSystemColumn(column.columnName));
  }
  public getInputName(input: any): string {
    return input.columnName?.split('_cd_')[0];
  }
  public isNumeric(type: string): boolean {
    return type === 'INTEGER' || type === 'DECIMAL';
  }
  public isDate(type: string): boolean {
    return type === 'DATE' || type === 'DATETIME';
  }
  public isBoolean(type: string): boolean {
    return type === 'BOOLEAN';
  }
  public isDropdown(type: string): boolean {
    return type === 'CODELOOKUP';
  }
  public isString(type: string): boolean {
    return type === 'STRING';
  }
  public isText(type: string): boolean {
    return type === 'TEXT';
  }
  public isColumnType(type: string, expected: string): boolean {
    return type === expected;
  }
  public buildPayload(inputs: any[], values: any, dateFormat: string, output: any): any {
    inputs.forEach((input) => {
      const value = values[this.getInputName(input)];
      const empty = value === '' || value === undefined || value === null;
      if (empty) {
        output[input.columnName] = null;
      } else if (this.isNumeric(input.columnDisplayType)) {
        output[input.columnName] = String(value);
      } else if (input.columnDisplayType === 'DATE') {
        output[input.columnName] = this.dateUtils.formatDate(value, dateFormat);
        output.dateFormat = dateFormat;
      } else if (input.columnDisplayType === 'DATETIME') {
        output[input.columnName] = this.dateUtils.formatDate(value, 'yyyy-MM-dd HH:mm:ss');
        output.dateTimeFormat = 'yyyy-MM-dd HH:mm:ss';
      } else {
        output[input.columnName] = value;
      }
    });
    return output;
  }
  public isSystemDefined(name: string): boolean {
    return this.systemFields.includes(name);
  }
  public getName(name: string): string {
    if (!name) {
      return '';
    }
    const label = name
      .split('_cd_')[0]
      .replace(/_/g, ' ')
      .replace(/([a-z])([A-Z])/g, '$1 $2');
    return label.charAt(0).toUpperCase() + label.slice(1);
  }
  public isValidUrl(value: string): boolean {
    try {
      return ['https:', 'http:'].includes(new URL(value).protocol);
    } catch (_) {
      return false;
    }
  }
}

export function appliesToClientLegalForm(table: any, legalFormId: number): boolean {
  const subtype = String(table.entitySubType || '')
    .trim()
    .toLowerCase();
  return !subtype || subtype === (Number(legalFormId) === 2 ? 'entity' : 'person');
}
