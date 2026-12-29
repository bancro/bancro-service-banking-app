import { CustomFieldValidation } from 'app/core/utils/custom-field-validation';
export class FormfieldBase {
  validation?: CustomFieldValidation;
  preserveExistingValue?: boolean;
  controlType: string;
  controlName: string;
  label: string;
  value: any;
  required: boolean;
  order: number;
  hint?: string;
  maxLength?: number;
  max?: number;
  inputMode?: string;
  numericType?: string;
  step?: string;
  positive?: boolean;

  constructor(
    options: {
      validation?: CustomFieldValidation;
      controlType?: string;
      controlName?: string;
      label?: string;
      value?: any;
      required?: boolean;
      hint?: string;
      maxLength?: number;
      max?: number;
      inputMode?: string;
      numericType?: string;
      step?: string;
      positive?: boolean;
      order?: number;
    } = {},
  ) {
    this.validation = options.validation;
    this.max = options.max;
    this.positive = !!options.positive;
    this.hint = options.hint;
    this.maxLength = options.maxLength;
    this.inputMode = options.inputMode;
    this.numericType = options.numericType;
    this.step = options.step;
    this.controlType = options.controlType || '';
    this.controlName = options.controlName || '';
    this.label = options.label || '';
    this.value = options.value === undefined ? '' : options.value;
    this.required = !!options.required;
    this.order = options.order === undefined ? 1 : options.order;
  }
}
