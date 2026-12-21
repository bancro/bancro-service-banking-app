import { FormfieldBase } from './formfield-base';
export class TextareaBase extends FormfieldBase {
  controlType = 'textarea';
  constructor(options: any = {}) {
    super(options);
  }
}
