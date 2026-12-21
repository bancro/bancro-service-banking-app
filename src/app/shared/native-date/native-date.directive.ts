import { localDateText, parseLocalDateText } from './local-date-value';
import { Directive, ElementRef, forwardRef, HostBinding, HostListener, Input, OnChanges } from '@angular/core';
import {
  AbstractControl,
  ControlValueAccessor,
  NG_VALIDATORS,
  NG_VALUE_ACCESSOR,
  ValidationErrors,
  Validator,
} from '@angular/forms';

/** Retain local calendar Date values when using the browser's native date control. */
@Directive({
  selector: 'input[mifosxNativeDate]',
  providers: [
    { provide: NG_VALUE_ACCESSOR, useExisting: forwardRef(() => NativeDateDirective), multi: true },
    { provide: NG_VALIDATORS, useExisting: forwardRef(() => NativeDateDirective), multi: true },
  ],
  standalone: false,
})
export class NativeDateDirective implements ControlValueAccessor, Validator, OnChanges {
  @Input() nativeMin: Date;
  @Input() nativeIncludeTime = false;
  @Input() nativeMax: Date;
  @HostBinding('attr.min') get minimum(): string {
    return this.dateString(this.nativeMin);
  }
  @HostBinding('attr.max') get maximum(): string {
    return this.dateString(this.nativeMax);
  }
  private invalidInput = false;
  private onChange: (value: Date | null) => void = () => {};
  private onTouched: () => void = () => {};
  private validatorChanged: () => void = () => {};

  constructor(private element: ElementRef<HTMLInputElement>) {}

  @HostListener('input', ['$event.target.value'])
  input(value: string): void {
    const parsed = parseLocalDateText(value, this.nativeIncludeTime);
    this.invalidInput = (!!value && !parsed) || this.element.nativeElement.validity.badInput;
    this.onChange(parsed);
  }

  @HostListener('blur') blur(): void {
    this.onTouched();
  }
  ngOnChanges(): void {
    this.validatorChanged();
  }
  registerOnChange(fn: (value: Date | null) => void): void {
    this.onChange = fn;
  }
  registerOnTouched(fn: () => void): void {
    this.onTouched = fn;
  }
  registerOnValidatorChange(fn: () => void): void {
    this.validatorChanged = fn;
  }
  setDisabledState(disabled: boolean): void {
    this.element.nativeElement.disabled = disabled;
  }
  writeValue(value: Date | null): void {
    this.invalidInput = false;
    this.element.nativeElement.value = this.dateString(value);
  }

  validate(control: AbstractControl): ValidationErrors | null {
    if (this.invalidInput) {
      return { nativeDate: true };
    }
    if (!control.value) {
      return null;
    }
    const value = this.dateString(control.value);
    if (!value) {
      return { nativeDate: true };
    }
    if (this.minimum && value < this.minimum) {
      return { nativeDateMin: true };
    }
    if (this.maximum && value > this.maximum) {
      return { nativeDateMax: true };
    }
    return null;
  }

  private dateString(value: Date | null): string {
    return localDateText(value, this.nativeIncludeTime);
  }
}
