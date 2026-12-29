import { customFieldError } from 'app/core/utils/custom-field-validation';
import { Injectable } from '@angular/core';
import { UntypedFormControl, UntypedFormGroup, Validators } from '@angular/forms';

import { FormfieldBase } from './formfield/model/formfield-base';

@Injectable({
  providedIn: 'root',
})
export class FormGroupService {
  constructor() {}

  createFormGroup(formfields: FormfieldBase[]) {
    const group: any = {};

    formfields.forEach((formfield) => {
      const rules = [];
      if (formfield.validation) {
        const original = formfield.value;
        rules.push((control: any) => {
          if (formfield.preserveExistingValue && control.value === original) { return null; }
          const error = customFieldError(formfield.validation, control.value);
          return error ? { customField: error } : null;
        });
      }
      if (formfield.positive) {
        rules.push((control: any) =>
          control.value === '' ||
          control.value === null ||
          control.value === undefined ||
          (Number.isFinite(Number(control.value)) && Number(control.value) > 0)
            ? null
            : { positive: true },
        );
      }
      if (formfield.max !== undefined) {
        rules.push(Validators.max(formfield.max));
      }
      if (formfield.required) {
        rules.push(Validators.required);
      }
      if (formfield.maxLength && !formfield.numericType) {
        rules.push(Validators.maxLength(formfield.maxLength));
      }
      if (formfield.numericType) {
        rules.push(Validators.pattern(formfield.numericType === 'integer' ? /^-?[0-9]+$/ : /^-?[0-9]+(?:\.[0-9]+)?$/));
      }
      group[formfield.controlName] = new UntypedFormControl(formfield.value, rules);
    });

    return new UntypedFormGroup(group);
  }
}
