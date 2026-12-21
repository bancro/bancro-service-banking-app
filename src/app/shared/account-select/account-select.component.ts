import {
  AfterContentInit,
  Component,
  ContentChildren,
  ElementRef,
  EventEmitter,
  forwardRef,
  Input,
  OnDestroy,
  Output,
  QueryList,
  ChangeDetectionStrategy,
} from '@angular/core';
import {
  AbstractControl,
  ControlValueAccessor,
  NG_VALIDATORS,
  NG_VALUE_ACCESSOR,
  ValidationErrors,
  Validator,
} from '@angular/forms';
import { coerceBooleanProperty } from '@angular/cdk/coercion';
import { Subscription } from 'rxjs';

/** Keeps the caller's option values and eligibility; search never invents an account. */
@Component({
  selector: 'mifosx-account-option',
  template: '<ng-content></ng-content>',
  styles: [':host { display: none; }'],
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: false,
})
export class AccountOptionComponent {
  @Input() value: any;
  @Input() code: string;
  @Input() disabled = false;
  constructor(private element: ElementRef<HTMLElement>) {}
  get label(): string {
    return (this.element.nativeElement.textContent || '').replace(/\s+/g, ' ').trim();
  }
}

let nextAccountSelect = 0;
@Component({
  selector: 'mifosx-account-select',
  templateUrl: './account-select.component.html',
  styleUrls: ['./account-select.component.scss'],
  providers: [
    { provide: NG_VALUE_ACCESSOR, useExisting: forwardRef(() => AccountSelectComponent), multi: true },
    { provide: NG_VALIDATORS, useExisting: forwardRef(() => AccountSelectComponent), multi: true },
  ],
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: false,
})
export class AccountSelectComponent implements ControlValueAccessor, Validator, AfterContentInit, OnDestroy {
  @ContentChildren(AccountOptionComponent, { descendants: true }) choices: QueryList<AccountOptionComponent>;
  @Input() label = 'Account';
  @Input() placeholder = 'Search account number, code or name';
  @Input() showLabel = true;
  @Output() selectionChange = new EventEmitter<{ source: AccountSelectComponent; value: any }>();
  readonly inputId = `account-choice-${++nextAccountSelect}`;
  value: any = null;
  query = '';
  open = false;
  touched = false;
  isRequired = false;
  isMultiple = false;
  activeIndex = -1;
  private inputDisabled = false;
  private formDisabled = false;
  private subscriptions = new Subscription();
  private control: AbstractControl;
  @Input() compareWith: (a: any, b: any) => boolean = (a, b) => a === b;
  private changed: (value: any) => void = () => {};
  private onTouched: () => void = () => {};
  private validationChanged: () => void = () => {};
  constructor(private element: ElementRef<HTMLElement>) {}
  @Input() set required(value: any) {
    this.isRequired = coerceBooleanProperty(value);
  }
  @Input() set disabled(value: any) {
    this.inputDisabled = coerceBooleanProperty(value);
  }
  @Input() set multiple(value: any) {
    this.isMultiple = coerceBooleanProperty(value);
  }
  get blocked(): boolean {
    return this.inputDisabled || this.formDisabled || !!this.element.nativeElement.closest('fieldset[disabled]');
  }
  get options(): AccountOptionComponent[] {
    return this.choices ? this.choices.toArray() : [];
  }
  get selected(): AccountOptionComponent[] {
    return this.options.filter((option) => this.isSelected(option));
  }
  get displayValue(): string {
    return this.open ? this.query : this.selected.map((option) => option.label).join(', ');
  }
  get invalid(): boolean {
    return !!this.control?.invalid;
  }
  get filtered(): AccountOptionComponent[] {
    const terms = this.query.toLocaleLowerCase().trim().split(/\s+/).filter(Boolean);
    return this.options.filter((option) =>
      terms.every((term) => `${option.code || ''} ${option.label}`.toLocaleLowerCase().includes(term)),
    );
  }
  isSelected(option: AccountOptionComponent): boolean {
    return this.isMultiple
      ? (this.value || []).some((value: any) => this.compareWith(value, option.value))
      : this.compareWith(this.value, option.value);
  }
  ngAfterContentInit(): void {
    this.subscriptions.add(
      this.choices.changes.subscribe(() => {
        this.activeIndex = -1;
        // Options may arrive after the saved value. Revalidate without changing that value.
        Promise.resolve().then(() => this.validationChanged());
      }),
    );
    Promise.resolve().then(() => this.validationChanged());
  }
  ngOnDestroy(): void {
    this.subscriptions.unsubscribe();
  }
  validate(control: AbstractControl): ValidationErrors | null {
    this.control = control;
    const values = this.isMultiple ? control.value || [] : [control.value];
    const nonempty = values.filter((value: any) => value !== null && value !== undefined && value !== '');
    if (this.isRequired && !nonempty.length) {
      return { required: true };
    }
    return nonempty.some(
      (value: any) => !this.options.some((option) => !option.disabled && this.compareWith(value, option.value)),
    )
      ? { accountSelection: true }
      : null;
  }
  registerOnValidatorChange(fn: () => void): void {
    this.validationChanged = fn;
  }
  writeValue(value: any): void {
    this.value = value;
    this.query = '';
    this.activeIndex = -1;
  }
  registerOnChange(fn: (value: any) => void): void {
    this.changed = fn;
  }
  registerOnTouched(fn: () => void): void {
    this.onTouched = fn;
  }
  setDisabledState(disabled: boolean): void {
    this.formDisabled = disabled;
    if (disabled) {
      this.open = false;
    }
  }
  show(): void {
    if (!this.blocked && !this.open) {
      this.query = '';
      this.open = true;
      this.activeIndex = -1;
    }
  }
  paste(event: ClipboardEvent): void {
    if (!event.clipboardData || this.blocked) {
      return;
    }
    event.preventDefault();
    const input = event.target as HTMLInputElement;
    this.search(
      input.value.slice(0, input.selectionStart) +
        event.clipboardData.getData('text') +
        input.value.slice(input.selectionEnd),
      true,
    );
  }
  search(text: string, pasted: boolean = false): void {
    if (this.blocked) {
      return;
    }
    this.open = true;
    this.query = text;
    this.activeIndex = -1;
    if (!this.isMultiple && this.value !== null) {
      this.value = null;
      this.changed(null);
    }
    const exact = this.options.filter(
      (option) => !option.disabled && option.code != null && String(option.code) === text.trim(),
    );
    if (pasted && exact.length === 1) {
      this.select(exact[0]);
    }
  }
  select(option: AccountOptionComponent): void {
    if (this.blocked || option.disabled || !this.options.includes(option)) {
      return;
    }
    this.value = this.isMultiple
      ? this.isSelected(option)
        ? this.value.filter((value: any) => !this.compareWith(value, option.value))
        : [...(this.value || []), option.value]
      : option.value;
    this.changed(this.value);
    this.selectionChange.emit({ source: this, value: this.value });
    this.touch();
    if (!this.isMultiple) {
      this.close();
    }
  }
  clear(): void {
    if (this.blocked) {
      return;
    }
    this.value = this.isMultiple ? [] : null;
    this.query = '';
    this.changed(this.value);
    this.touch();
    this.selectionChange.emit({ source: this, value: this.value });
    this.close();
  }
  touch(): void {
    this.touched = true;
    this.onTouched();
  }
  close(): void {
    this.open = false;
    this.query = '';
    this.activeIndex = -1;
    this.touch();
  }
  keydown(event: KeyboardEvent): void {
    if (this.blocked) {
      return;
    }
    if (event.key === 'Escape' || event.key === 'Tab') {
      this.close();
      if (event.key === 'Escape') {
        event.preventDefault();
      }
    } else if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
      event.preventDefault();
      this.show();
      const direction = event.key === 'ArrowDown' ? 1 : -1;
      let index = this.activeIndex + direction;
      while (index >= 0 && index < this.filtered.length && this.filtered[index].disabled) {
        index += direction;
      }
      if (index >= 0 && index < this.filtered.length) {
        this.activeIndex = index;
      }
      setTimeout(
        () =>
          document.getElementById(`${this.inputId}-option-${this.activeIndex}`)?.scrollIntoView({ block: 'nearest' }),
      );
    } else if (event.key === 'Enter' && this.open) {
      event.preventDefault();
      const exact = this.filtered.filter(
        (candidate) => !candidate.disabled && String(candidate.code) === this.query.trim(),
      );
      const option = this.filtered[this.activeIndex] || (exact.length === 1 ? exact[0] : null);
      if (option) {
        this.select(option);
      }
    }
  }
}
