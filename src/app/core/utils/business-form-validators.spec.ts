import { FormControl, FormGroup } from '@angular/forms';
import {
  personalName,
  phoneNumber,
  nonBlank,
  nonNegative,
  decimalPlaces,
  orderedAmounts,
  ageMatchesBirthDate,
} from './business-form-validators';
describe('Workbook numeric and contact validation', () => {
  it('rejects letters and short phones while preserving international numbers', () => {
    for (const value of ['abc12', '12', '+23470abc']) {
      expect(phoneNumber(new FormControl(value))).toBeTruthy();
    }
    for (const value of ['', '08012345678', '+2348012345678']) {
      expect(phoneNumber(new FormControl(value))).toBeNull();
    }
  });
  it('rejects whitespace-only names and negative or malformed amounts', () => {
    expect(nonBlank(new FormControl('   '))).toEqual({ required: true });
    for (const value of [-1, 'bad']) {
      expect(nonNegative(new FormControl(value))).toBeTruthy();
    }
    expect(nonNegative(new FormControl(0))).toBeNull();
  });
  it('requires a supported whole number of decimal places', () => {
    for (const value of [-3, 1.5, 7, '', null]) {
      expect(decimalPlaces(new FormControl(value))).toBeTruthy();
    }
    expect(decimalPlaces(new FormControl(2))).toBeNull();
  });
  it('rejects reversed bounds and defaults outside bounds, then permits correction', () => {
    const form = new FormGroup(
      { min: new FormControl(500000), amount: new FormControl(1000), max: new FormControl(100) },
      orderedAmounts('min', 'amount', 'max'),
    );
    expect(form.hasError('amountRange')).toBe(true);
    form.setValue({ min: 100, amount: 1000, max: 10000 });
    expect(form.valid).toBe(true);
    form.patchValue({ amount: 10001 });
    expect(form.invalid).toBe(true);
  });
});

describe('Family age consistency', () => {
  it('requires age at the business date, including the birthday boundary', () => {
    const form = new FormGroup(
      { dateOfBirth: new FormControl(new Date(2000, 11, 30)), age: new FormControl(26) },
      ageMatchesBirthDate(new Date(2026, 11, 29)),
    );
    expect(form.hasError('ageBirthDate')).toBe(true);
    form.patchValue({ age: 25 });
    expect(form.valid).toBe(true);
    form.patchValue({ dateOfBirth: new Date(2000, 11, 29), age: 26 });
    expect(form.valid).toBe(true);
    form.patchValue({ dateOfBirth: new Date(2027, 0, 1) });
    expect(form.invalid).toBe(true);
  });
});

describe('Consistent personal-name validation', () => {
  it('allows international names and rejects numeric or symbol-only names', () => {
    for (const name of ['O\'Neill', 'Anne-Marie', 'Ada Okafor', '\u00c9lodie', '\u674e']) {
      expect(personalName(new FormControl(name))).toBeNull();
    }
    for (const name of ['Ada123', '123', '_name', '@name']) {
      expect(personalName(new FormControl(name))).toBeTruthy();
    }
  });
});
