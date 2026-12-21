import { Directive, ElementRef, forwardRef, HostListener, Injector, OnDestroy, OnInit, Renderer2 } from '@angular/core';
import {
  AbstractControl,
  ControlValueAccessor,
  NG_VALIDATORS,
  NG_VALUE_ACCESSOR,
  ValidationErrors,
  Validator,
} from '@angular/forms';
import { MatInput } from '@angular/material/input';

/** Group the visible amount without sending separators to the API or formatting account identifiers. */
@Directive({
  selector: 'input[mifosxAmount]',
  providers: [
    { provide: NG_VALUE_ACCESSOR, useExisting: forwardRef(() => AmountInputDirective), multi: true },
    { provide: NG_VALIDATORS, useExisting: forwardRef(() => AmountInputDirective), multi: true },
  ],
  standalone: false,
})
export class AmountInputDirective implements ControlValueAccessor, Validator, OnInit, OnDestroy {
  private static nextErrorId = 0;
  private invalid = false;
  private composing = false;
  private readonly numeric: boolean;
  private writtenValue: any;
  private hasWrittenValue = false;
  private errorElement: HTMLElement;
  private readonly errorId = 'amount-format-' + AmountInputDirective.nextErrorId++;
  private change = (_value: any) => {};
  private touched = () => {};
  private validateChanged = () => {};

  constructor(
    private element: ElementRef<HTMLInputElement>,
    private renderer: Renderer2,
    private injector: Injector,
  ) {
    this.numeric = element.nativeElement.type === 'number';
    renderer.setAttribute(element.nativeElement, 'type', 'text');
    renderer.setAttribute(element.nativeElement, 'inputmode', 'decimal');
  }

  ngOnInit(): void {
    // MatInput applies its own type input after directive construction. A native
    // number field discards comma-formatted values and cannot retain the caret.
    // Resolve it after construction to avoid the NgControl/value-accessor cycle.
    const materialInput = this.injector.get(MatInput, null, { self: true });
    if (materialInput) {
      materialInput.type = 'text';
    }
    this.renderer.setAttribute(this.element.nativeElement, 'type', 'text');
    if (this.hasWrittenValue) {
      this.writeValue(this.writtenValue);
    }
  }

  private group(value: string): string {
    const [whole, fraction] = value.split('.');
    return (
      whole.replace(/^(-?)0+(?=\d)/, '$1').replace(/\B(?=(\d{3})+(?!\d))/g, ',') +
      (fraction === undefined ? '' : '.' + fraction)
    );
  }
  private exactNumeric(raw: string): boolean {
    const value = Number(raw);
    if (!Number.isFinite(value) || !Number.isSafeInteger(Math.trunc(value))) {
      return false;
    }
    const normalize = (text: string) =>
      text
        .replace(/^(-?)0+(?=\d)/, '$1')
        .replace(/(\.\d*?)0+$/, '$1')
        .replace(/\.$/, '')
        .replace(/^(-?)\./, '$10.')
        .replace(/^-0$/, '0');
    const numericText = String(value).includes('e')
      ? value.toFixed(Math.min(20, raw.split('.')[1]?.length || 0))
      : String(value);
    return normalize(raw) === normalize(numericText);
  }
  writeValue(value: any): void {
    this.writtenValue = value;
    this.hasWrittenValue = true;
    let raw = value === null || value === undefined ? '' : String(value);
    // API numbers may use exponent notation internally; display their decimal value without rounding.
    if (typeof value === 'number' && Number.isFinite(value) && /e/i.test(raw)) {
      const [coefficient, exponent] = raw.toLowerCase().split('e');
      const negative = coefficient.startsWith('-');
      const unsigned = negative ? coefficient.slice(1) : coefficient;
      const digits = unsigned.replace('.', '');
      const decimal = (unsigned.indexOf('.') < 0 ? unsigned.length : unsigned.indexOf('.')) + Number(exponent);
      raw =
        (negative ? '-' : '') +
        (decimal <= 0
          ? '0.' + '0'.repeat(-decimal) + digits
          : decimal >= digits.length
          ? digits + '0'.repeat(decimal - digits.length)
          : digits.slice(0, decimal) + '.' + digits.slice(decimal));
    }
    this.invalid = raw !== '' && (!/^-?\d*(?:\.\d*)?$/.test(raw) || (this.numeric && !this.exactNumeric(raw)));
    this.renderer.setProperty(this.element.nativeElement, 'value', this.invalid ? raw : this.group(raw));
    this.feedback();
  }
  registerOnChange(fn: any): void {
    this.change = fn;
  }
  registerOnTouched(fn: any): void {
    this.touched = fn;
  }
  registerOnValidatorChange(fn: () => void): void {
    this.validateChanged = fn;
  }
  setDisabledState(disabled: boolean): void {
    this.renderer.setProperty(this.element.nativeElement, 'disabled', disabled);
  }
  validate(_control: AbstractControl): ValidationErrors | null {
    return this.invalid ? { amountFormat: true } : null;
  }

  @HostListener('blur') blur(): void {
    this.touched();
  }
  @HostListener('compositionstart') compositionStart(): void {
    this.composing = true;
  }
  @HostListener('compositionend') compositionEnd(): void {
    this.composing = false;
    this.input();
  }
  @HostListener('input') input(): void {
    if (this.composing) {
      return;
    }
    const input = this.element.nativeElement;
    const position = input.selectionStart ?? input.value.length;
    const logicalPosition = input.value.slice(0, position).replace(/,/g, '').length;
    const raw = input.value.replace(/,/g, '');
    this.invalid =
      raw !== '' && (!/^-?(?:\d+(?:\.\d*)?|\.\d+)$/.test(raw) || (this.numeric && !this.exactNumeric(raw)));
    if (!this.invalid) {
      const grouped = this.group(raw);
      input.value = grouped;
      let cursor = 0;
      let seen = 0;
      while (cursor < grouped.length && seen < logicalPosition) {
        if (grouped[cursor] !== ',') {
          seen++;
        }
        cursor++;
      }
      input.setSelectionRange(cursor, cursor);
    }
    // Invalid text remains invalid, never silently converted to another amount or to zero.
    this.change(
      this.invalid ? input.value : raw === '' ? (this.numeric ? null : '') : this.numeric ? Number(raw) : raw,
    );
    this.feedback();
    this.validateChanged();
  }

  @HostListener('beforeinput', ['$event']) beforeInput(event: InputEvent): void {
    const input = this.element.nativeElement;
    const start = input.selectionStart;
    if (
      event.inputType === 'deleteContentBackward' &&
      start === input.selectionEnd &&
      start > 1 &&
      input.value[start - 1] === ','
    ) {
      event.preventDefault();
      input.value = input.value.slice(0, start - 2) + input.value.slice(start);
      input.setSelectionRange(start - 2, start - 2);
      this.input();
    }
  }

  @HostListener('paste', ['$event']) paste(event: ClipboardEvent): void {
    const text = event.clipboardData?.getData('text')?.trim();
    if (text === undefined) {
      return;
    }
    event.preventDefault();
    const input = this.element.nativeElement;
    const valid = /^-?(?:\d+(?:\.\d*)?|\d{1,3}(?:,\d{3})+(?:\.\d*)?|\.\d+)$/.test(text);
    const start = input.selectionStart ?? 0;
    const end = input.selectionEnd ?? start;
    input.value = input.value.slice(0, start) + text + input.value.slice(end);
    input.setSelectionRange(start + text.length, start + text.length);
    if (!valid) {
      this.invalid = true;
      this.change(input.value);
      this.feedback();
      this.validateChanged();
      return;
    }
    this.input();
  }

  private feedback(): void {
    const input = this.element.nativeElement;
    input.setCustomValidity(this.invalid ? 'Enter a valid amount within the supported precision.' : '');
    if (this.invalid && !this.errorElement && input.parentNode) {
      this.errorElement = this.renderer.createElement('span');
      this.renderer.setAttribute(this.errorElement, 'id', this.errorId);
      this.renderer.setAttribute(this.errorElement, 'role', 'status');
      this.renderer.setStyle(this.errorElement, 'display', 'block');
      this.renderer.setStyle(this.errorElement, 'font-size', '12px');
      this.renderer.setStyle(this.errorElement, 'line-height', '18px');
      this.renderer.setStyle(this.errorElement, 'color', '#b42318');
      this.renderer.setProperty(
        this.errorElement,
        'textContent',
        'Enter a valid amount, such as 1,234.50. Reduce excess decimal places if needed.',
      );
      this.renderer.insertBefore(input.parentNode, this.errorElement, input.nextSibling);
    }
    if (this.errorElement) {
      this.renderer.setStyle(this.errorElement, 'display', this.invalid ? 'block' : 'none');
      const descriptions = (input.getAttribute('aria-describedby') || '')
        .split(' ')
        .filter((id) => id && id !== this.errorId);
      if (this.invalid) {
        descriptions.push(this.errorId);
      }
      this.renderer.setAttribute(input, 'aria-describedby', descriptions.join(' '));
    }
  }

  ngOnDestroy(): void {
    if (this.errorElement?.parentNode) {
      this.renderer.removeChild(this.errorElement.parentNode, this.errorElement);
    }
  }
}
