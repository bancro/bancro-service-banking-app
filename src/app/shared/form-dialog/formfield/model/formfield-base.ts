export class FormfieldBase {

  controlType: string;
  controlName: string;
  label: string;
  value: any;
  required: boolean;
  order: number;
  hint?: string;
  maxLength?: number;
  inputMode?: string;
  numericType?: string;
  step?: string;
  positive?: boolean;

  constructor(options: {
              controlType?: string,
              controlName?: string,
              label?: string,
              value?: any,
              required?: boolean,
              hint?: string,
              maxLength?: number,
              inputMode?: string,
              numericType?: string,
              step?: string,
              positive?: boolean,
              order?: number
    } = {}) {
      this.positive = !!options.positive;
      this.hint = options.hint; this.maxLength = options.maxLength; this.inputMode = options.inputMode;
      this.numericType = options.numericType; this.step = options.step;
      this.controlType = options.controlType || '';
      this.controlName = options.controlName || '';
      this.label = options.label || '';
      this.value = options.value === undefined ? '' : options.value;
      this.required = !!options.required;
      this.order = options.order === undefined ? 1 : options.order;
  }

}
