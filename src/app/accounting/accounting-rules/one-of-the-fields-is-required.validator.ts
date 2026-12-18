import { UntypedFormGroup, ValidatorFn, ValidationErrors } from '@angular/forms';
export const oneOfTheFieldsIsRequiredValidator: ValidatorFn = (form: UntypedFormGroup): ValidationErrors | null => {
  const valid = (side: string): boolean => {
    const mode = form.get(side + 'RuleType')?.value;
    if (mode === 'fixedAccount') {
      return Number(form.get(side === 'debit' ? 'accountToDebit' : 'accountToCredit')?.value) > 0;
    }
    const tags = form.get(side + 'Tags')?.value;
    return mode === 'listOfAccounts' && Array.isArray(tags) && tags.length > 0 && tags.every((id) => Number(id) > 0);
  };
  return valid('debit') && valid('credit') ? null : { postingSides: true };
};
