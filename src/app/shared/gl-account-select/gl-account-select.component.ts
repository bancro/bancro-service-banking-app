import { Component, Input, ViewChild, HostListener, forwardRef, ChangeDetectionStrategy } from '@angular/core';
import { CdkOverlayOrigin } from '@angular/cdk/overlay';
import { ControlValueAccessor, NG_VALUE_ACCESSOR } from '@angular/forms';

export interface GlAccountOption {
  id: number;
  glCode?: string;
  name?: string;
}

let nextId = 0;

/** Uses the caller's eligible account set; never broadens posting permissions. */
@Component({
  selector: 'mifosx-gl-account-select',
  templateUrl: './gl-account-select.component.html',
  styleUrls: ['./gl-account-select.component.scss'],
  providers: [{ provide: NG_VALUE_ACCESSOR, useExisting: forwardRef(() => GlAccountSelectComponent), multi: true }],
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: false,
})
export class GlAccountSelectComponent implements ControlValueAccessor {
  @Input() set accounts(value: GlAccountOption[]) {
    this.options = value || [];
    this.restoreLabel();
  }

  get filtered(): GlAccountOption[] {
    const text = this.query.trim().toLocaleLowerCase();
    if (this.value !== null || !text) {
      return this.options;
    }
    return this.options.filter((account) =>
      `${account.glCode || ''} ${account.name || ''}`.toLocaleLowerCase().includes(text),
    );
  }
  @Input() label = 'GL account';
  @Input() required = false;
  @Input() locked = false;
  @Input() placeholder = 'Search GL code or account name';
  @ViewChild(CdkOverlayOrigin) origin: CdkOverlayOrigin;
  overlayWidth = 320;
  readonly inputId = `gl-account-${++nextId}`;
  options: GlAccountOption[] = [];
  query = '';
  value: number = null;
  open = false;
  disabled = false;
  activeIndex = -1;
  @HostListener('window:resize')
  updateOverlayWidth(): void {
    const width = this.origin?.elementRef.nativeElement.getBoundingClientRect().width;
    if (width > 0) {
      this.overlayWidth = width;
    }
  }
  private changed: (value: number) => void = () => {};
  touched: () => void = () => {};

  labelFor(account: GlAccountOption): string {
    return [account.glCode, account.name].filter(Boolean).join(' · ') || `GL account ${account.id}`;
  }

  writeValue(value: number): void {
    this.value = value === null || value === undefined || String(value) === '' ? null : Number(value);
    this.restoreLabel();
  }
  registerOnChange(fn: (value: number) => void): void {
    this.changed = fn;
  }
  registerOnTouched(fn: () => void): void {
    this.touched = fn;
  }
  setDisabledState(disabled: boolean): void {
    this.disabled = disabled;
    if (disabled) {
      this.open = false;
    }
  }
  private restoreLabel(): void {
    const selected = this.options.find((account) => account.id === this.value);
    this.query = selected ? this.labelFor(selected) : '';
  }
  show(): void {
    if (this.disabled || this.locked) {
      return;
    }
    this.updateOverlayWidth();
    this.open = true;
    this.activeIndex = -1;
  }
  paste(event: ClipboardEvent): void {
    if (!event.clipboardData || this.disabled || this.locked) {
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
    if (this.disabled || this.locked) {
      return;
    }
    this.query = text;
    this.value = null;
    this.changed(null);
    this.show();
    // Pasting a unique complete GL code resolves immediately; partial matches require selection.
    const exact = this.options.filter((account) => account.glCode && account.glCode === text.trim());
    if (pasted && exact.length === 1) {
      this.select(exact[0]);
    }
  }
  select(account: GlAccountOption): void {
    if (this.disabled || this.locked || !this.options.includes(account)) {
      return;
    }
    this.value = account.id;
    this.query = this.labelFor(account);
    this.changed(account.id);
    this.touched();
    this.open = false;
    this.activeIndex = -1;
  }
  clear(): void {
    if (this.disabled || this.locked) {
      return;
    }
    this.value = null;
    this.query = '';
    this.changed(null);
    this.touched();
    this.open = false;
  }
  close(): void {
    this.open = false;
    this.activeIndex = -1;
    this.touched();
  }
  keydown(event: KeyboardEvent): void {
    if (this.disabled || this.locked) {
      return;
    }
    if (event.key === 'Escape' || event.key === 'Tab') {
      this.close();
      if (event.key === 'Escape') {
        event.preventDefault();
      }
    } else if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
      event.preventDefault();
      if (!this.open) {
        this.show();
      }
      this.activeIndex = Math.max(
        0,
        Math.min(this.filtered.length - 1, this.activeIndex + (event.key === 'ArrowDown' ? 1 : -1)),
      );
      setTimeout(
        () =>
          document.getElementById(`${this.inputId}-option-${this.activeIndex}`)?.scrollIntoView({ block: 'nearest' }),
      );
    } else if (event.key === 'Enter' && this.open) {
      event.preventDefault();
      const exact = this.filtered.filter((option) => option.glCode === this.query.trim());
      const account = this.filtered[this.activeIndex] || (exact.length === 1 ? exact[0] : null);
      if (account) {
        this.select(account);
      }
    }
  }
}
