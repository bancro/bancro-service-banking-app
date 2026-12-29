import { AbstractControl, ValidationErrors, ValidatorFn } from '@angular/forms';

export const phoneNumber: ValidatorFn = (control: AbstractControl): ValidationErrors | null => {
  const value = String(control.value ?? '').trim();
  return !value || /^\+?[0-9]{7,15}$/.test(value) ? null : { phoneNumber: true };
};
export const nonBlank: ValidatorFn = (control: AbstractControl): ValidationErrors | null =>
  String(control.value ?? '').trim() ? null : { required: true };
export const nonNegative: ValidatorFn = (control: AbstractControl): ValidationErrors | null => {
  const value = control.value;
  return value === '' || value == null || (Number.isFinite(Number(value)) && Number(value) >= 0)
    ? null
    : { nonNegative: true };
};
export const decimalPlaces: ValidatorFn = (control: AbstractControl): ValidationErrors | null =>
  control.value != null &&
  control.value !== '' &&
  Number.isInteger(Number(control.value)) &&
  Number(control.value) >= 0 &&
  Number(control.value) <= 6
    ? null
    : { decimalPlaces: true };
export function orderedAmounts(min: string, value: string, max: string): ValidatorFn {
  return (form: AbstractControl) => {
    const values = [min, value, max].map((name) => form.get(name)?.value);
    const present = (v: any) => v !== '' && v != null;
    const [lo, amount, hi] = values;
    return (present(lo) && present(hi) && Number(lo) > Number(hi)) ||
      (present(lo) && present(amount) && Number(amount) < Number(lo)) ||
      (present(hi) && present(amount) && Number(amount) > Number(hi))
      ? { amountRange: true }
      : null;
  };
}

export function ageMatchesBirthDate(asOf: Date): ValidatorFn {
  return (form: AbstractControl) => {
    const raw = form.get('dateOfBirth')?.value;
    const age = form.get('age')?.value;
    if (!raw || age === '' || age == null) {
      return null;
    }
    const birth = raw instanceof Date ? raw : new Date(raw);
    if (!Number.isFinite(birth.getTime()) || !Number.isFinite(asOf?.getTime())) {
      return { ageBirthDate: true };
    }
    const years =
      asOf.getFullYear() -
      birth.getFullYear() -
      (asOf.getMonth() < birth.getMonth() || (asOf.getMonth() === birth.getMonth() && asOf.getDate() < birth.getDate())
        ? 1
        : 0);
    return years < 0 || Number(age) !== years ? { ageBirthDate: true } : null;
  };
}

/** Personal names allow Unicode letters, marks and customary separators. */
export const personalName: ValidatorFn = (control: AbstractControl): ValidationErrors | null => {
  const value = String(control.value ?? '').trim();
  return !value || /^[\p{L}\p{M}][\p{L}\p{M} .\x27\u2019-]*$/u.test(value) ? null : { personalName: true };
};

export const twoDecimalAmount: ValidatorFn = (control: AbstractControl): ValidationErrors | null => {
  const value = String(control.value ?? '');
  return !value || /^\d+(?:\.\d{1,2})?$/.test(value) ? null : { amountPrecision: true };
};
