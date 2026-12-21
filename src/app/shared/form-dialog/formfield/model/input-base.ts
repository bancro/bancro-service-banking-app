import { FormfieldBase } from './formfield-base';

export class InputBase extends FormfieldBase {
  controlType = 'input';
  type: string;

  constructor(options: ConstructorParameters<typeof FormfieldBase>[0] & { type?: string } = {}) {
    super(options);
    this.type = options['type'] || 'text';
  }
}
