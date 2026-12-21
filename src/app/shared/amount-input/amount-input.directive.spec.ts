import { Component, ChangeDetectionStrategy } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { FormControl, ReactiveFormsModule, Validators } from '@angular/forms';
import { AmountInputDirective } from './amount-input.directive';
import { MatInputModule } from '@angular/material/input';
import { MatFormFieldModule } from '@angular/material/form-field';
import { NoopAnimationsModule } from '@angular/platform-browser/animations';

@Component({
  template:
    '<mat-form-field><input matInput mifosxAmount type="number" [formControl]="amount" required></mat-form-field>',
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: false,
})
class MaterialHostComponent {
  amount = new FormControl(1234567.89, [Validators.required, Validators.min(0)]);
}

describe('Grouped monetary input in existing form fields', () => {
  it('retains every typed digit after MatInput initializes its number type', async () => {
    await TestBed.configureTestingModule({
      declarations: [MaterialHostComponent, AmountInputDirective],
      imports: [ReactiveFormsModule, MatInputModule, MatFormFieldModule, NoopAnimationsModule],
    }).compileComponents();
    const fixture = TestBed.createComponent(MaterialHostComponent);
    fixture.detectChanges();
    const input: HTMLInputElement = fixture.nativeElement.querySelector('input');
    expect(input.type).toBe('text');
    expect(input.value).toBe('1,234,567.89');
    input.value = '';
    input.dispatchEvent(new Event('input'));
    fixture.detectChanges();
    for (const digit of '9999999') {
      input.value += digit;
      input.setSelectionRange(input.value.length, input.value.length);
      input.dispatchEvent(new Event('input'));
      fixture.detectChanges();
    }
    expect(input.value).toBe('9,999,999');
    expect(fixture.componentInstance.amount.value).toBe(9999999);
    expect(fixture.componentInstance.amount.valid).toBe(true);
    input.value = '-2';
    input.dispatchEvent(new Event('input'));
    fixture.detectChanges();
    expect(fixture.componentInstance.amount.hasError('min')).toBe(true);
  });
});

@Component({
  template:
    '<input type="number" mifosxAmount [formControl]="amount"><input type="text" mifosxAmount [formControl]="textAmount"><input type="number" [formControl]="accountId">',
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: false,
})
class HostComponent {
  amount = new FormControl(0, [Validators.required, Validators.min(0)]);
  textAmount = new FormControl('0.30');
  accountId = new FormControl(1234567);
}
describe('Grouped monetary input', () => {
  let fixture: any;
  let input: HTMLInputElement;
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [HostComponent, AmountInputDirective],
      imports: [ReactiveFormsModule],
    }).compileComponents();
    fixture = TestBed.createComponent(HostComponent);
    fixture.detectChanges();
    input = fixture.nativeElement.querySelector('input');
  });
  function type(value: string, cursor: number = value.length) {
    input.value = value;
    input.setSelectionRange(cursor, cursor);
    input.dispatchEvent(new Event('input'));
    fixture.detectChanges();
  }
  function paste(text: string) {
    input.select();
    const data = new DataTransfer();
    data.setData('text/plain', text);
    input.dispatchEvent(new ClipboardEvent('paste', { clipboardData: data, cancelable: true }));
    fixture.detectChanges();
  }
  it('groups while typing but keeps the exact numeric request amount', () => {
    type('9999999.25');
    expect(input.value).toBe('9,999,999.25');
    expect(fixture.componentInstance.amount.value).toBe(9999999.25);
    expect(fixture.componentInstance.amount.valid).toBe(true);
    type('09999999');
    expect(input.value).toBe('9,999,999');
    expect(fixture.componentInstance.amount.value).toBe(9999999);
  });
  it('preserves caret during middle edits and permits deletion beside a separator', () => {
    type('1,9234.50', 3);
    expect(input.value).toBe('19,234.50');
    expect(input.selectionStart).toBe(2);
    type('1,234', 2);
    input.setSelectionRange(2, 2);
    input.dispatchEvent(new InputEvent('beforeinput', { inputType: 'deleteContentBackward', cancelable: true }));
    expect(input.value).toBe('234');
    expect(fixture.componentInstance.amount.value).toBe(234);
  });
  it('accepts correctly grouped paste and rejects malformed or scientific amounts', () => {
    paste('1,234,567.89');
    expect(fixture.componentInstance.amount.value).toBe(1234567.89);
    for (const value of ['1,23', '1e6', 'NGN 100', '12.3.4']) {
      paste(value);
      expect(fixture.componentInstance.amount.hasError('amountFormat')).toBe(true);
      expect(input.value).toBe(value);
      expect(input.validity.customError).toBe(true);
      expect(fixture.nativeElement.textContent).toContain('Enter a valid amount');
    }
    type('1234.50');
    expect(input.validity.customError).toBe(false);
    expect(input.getAttribute('aria-describedby')).not.toContain('amount-format-');
  });
  it('clears to null, retains required/min validation, and follows programmatic disabled state', () => {
    type('');
    expect(fixture.componentInstance.amount.value).toBeNull();
    expect(fixture.componentInstance.amount.hasError('required')).toBe(true);
    type('-2');
    expect(fixture.componentInstance.amount.hasError('min')).toBe(true);
    fixture.componentInstance.amount.setValue(1234.5);
    fixture.detectChanges();
    expect(input.value).toBe('1,234.5');
    fixture.componentInstance.amount.disable();
    fixture.detectChanges();
    expect(input.disabled).toBe(true);
  });
  it('retains string decimal precision and leaves account identifiers alone', () => {
    const inputs = fixture.nativeElement.querySelectorAll('input');
    inputs[1].value = '1234.500';
    inputs[1].dispatchEvent(new Event('input'));
    expect(inputs[1].value).toBe('1,234.500');
    expect(fixture.componentInstance.textAmount.value).toBe('1234.500');
    expect(inputs[2].type).toBe('number');
    expect(inputs[2].value).toBe('1234567');
  });
  it('rejects amounts that would lose numeric precision rather than rounding silently', () => {
    type('999999999999999999.99');
    expect(fixture.componentInstance.amount.hasError('amountFormat')).toBe(true);
    type('0.00000001');
    expect(fixture.componentInstance.amount.valid).toBe(true);
    expect(fixture.componentInstance.amount.value).toBe(0.00000001);
    type('0.100000000000000005');
    expect(fixture.componentInstance.amount.hasError('amountFormat')).toBe(true);
  });
  it('restores small decimal API values and accepts a signed fraction without rounding', () => {
    fixture.componentInstance.amount.setValue(0.00000001);
    fixture.detectChanges();
    expect(input.value).toBe('0.00000001');
    expect(fixture.componentInstance.amount.valid).toBe(true);
    type('-.50');
    expect(fixture.componentInstance.amount.value).toBe(-0.5);
    expect(fixture.componentInstance.amount.hasError('amountFormat')).toBe(false);
  });
});
