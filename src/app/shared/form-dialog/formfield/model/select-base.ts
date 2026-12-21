import { FormfieldBase } from './formfield-base';

export class SelectBase extends FormfieldBase {
  controlType = 'select';
  options: {
    label: string;
    value: string;
    data: {}[];
  };

  constructor(
    options: ConstructorParameters<typeof FormfieldBase>[0] & {
      options?: { label: string; value: string; data: any[] };
    } = {},
  ) {
    super(options);
    this.options = options['options'];
  }
}
