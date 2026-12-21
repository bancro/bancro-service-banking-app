import { Component, ChangeDetectionStrategy } from '@angular/core';
import { ComponentFixture, TestBed, fakeAsync, tick } from '@angular/core/testing';
import { CommonModule } from '@angular/common';
import { OverlayModule, OverlayContainer } from '@angular/cdk/overlay';
import { FormControl, ReactiveFormsModule } from '@angular/forms';
import { By } from '@angular/platform-browser';
import { IconsModule } from '../icons.module';
import { AccountSelectComponent, AccountOptionComponent } from './account-select.component';

@Component({
  template: `<fieldset [disabled]="locked">
    <mifosx-account-select
      label="Repayment account"
      [required]="required"
      [multiple]="multiple"
      [formControl]="control"
      (selectionChange)="events.push($event.value)"
    >
      @for (account of accounts; track account) {
      <mifosx-account-option
        [value]="objects ? account : account.id"
        [code]="account.code"
        [disabled]="account.disabled"
      >
        {{ account.code }} · {{ account.name }} · {{ account.currency }}
      </mifosx-account-option>
      }
    </mifosx-account-select>
  </fieldset>`,
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: false,
})
class HostComponent {
  control = new FormControl(null);
  required = true;
  multiple = false;
  objects = false;
  locked = false;
  events: any[] = [];
  accounts = [
    { id: 1, code: '00110', name: 'Synthetic Customer savings', currency: 'NGN', disabled: false },
    { id: 2, code: '00220', name: 'Synthetic Customer loan', currency: 'NGN', disabled: false },
    { id: 3, code: '00330', name: 'Closed account', currency: 'NGN', disabled: true },
  ];
}
describe('Shared searchable account selection', () => {
  let fixture: ComponentFixture<HostComponent>;
  let host: HostComponent;
  let component: AccountSelectComponent;
  let overlay: OverlayContainer;
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [CommonModule, ReactiveFormsModule, OverlayModule, IconsModule],
      declarations: [HostComponent, AccountSelectComponent, AccountOptionComponent],
    }).compileComponents();
    fixture = TestBed.createComponent(HostComponent);
    host = fixture.componentInstance;
    fixture.detectChanges();
    await fixture.whenStable();
    fixture.detectChanges();
    component = fixture.debugElement.query(By.directive(AccountSelectComponent)).componentInstance;
    overlay = TestBed.inject(OverlayContainer);
  });
  afterEach(() => overlay.ngOnDestroy());
  function input(text: string, pasted: boolean = false) {
    const element: HTMLInputElement = fixture.nativeElement.querySelector('input');
    element.value = text;
    element.dispatchEvent(new InputEvent('input', { inputType: pasted ? 'insertFromPaste' : 'insertText' }));
    fixture.detectChanges();
  }
  it('handles a real clipboard event without depending on browser inputType', () => {
    const element: HTMLInputElement = fixture.nativeElement.querySelector('input');
    const clipboard = new DataTransfer();
    clipboard.setData('text', '00220');
    element.dispatchEvent(new ClipboardEvent('paste', { clipboardData: clipboard, cancelable: true }));
    fixture.detectChanges();
    expect(host.control.value).toBe(2);
    expect(component.open).toBe(false);
  });
  it('resolves a unique pasted code while preserving leading zeroes and numeric IDs', () => {
    input(' 00220 ', true);
    expect(host.control.value).toBe(2);
    expect(host.control.valid).toBe(true);
    expect(component.displayValue).toContain('00220');
    expect(host.events).toEqual([2]);
  });
  it('matches name, number and currency without turning partial text into a selection', () => {
    input('synthetic NGN loan');
    expect(component.filtered.length).toBe(1);
    expect(host.control.invalid).toBe(true);
    (overlay.getContainerElement().querySelector('[role=option]') as HTMLElement).click();
    expect(host.control.value).toBe(2);
  });
  it('does not guess between duplicate codes or select a typed prefix', () => {
    host.accounts = [...host.accounts, { ...host.accounts[0], id: 4 }];
    fixture.detectChanges();
    input('00110', true);
    expect(host.control.value).toBeNull();
    input('002');
    expect(host.control.value).toBeNull();
  });
  it('clears a stale selected ID as soon as search text changes', () => {
    host.control.setValue(1);
    input('missing');
    expect(host.control.value).toBeNull();
    expect(host.control.invalid).toBe(true);
    expect(overlay.getContainerElement().textContent).toContain('No matching accounts');
  });
  it('preserves the saved ID while asynchronous options load and revalidates when they arrive', fakeAsync(() => {
    const accounts = host.accounts;
    host.accounts = [];
    fixture.detectChanges();
    tick();
    host.control.setValue(2);
    expect(host.control.invalid).toBe(true);
    host.accounts = accounts;
    fixture.detectChanges();
    tick();
    fixture.detectChanges();
    expect(host.control.value).toBe(2);
    expect(host.control.valid).toBe(true);
    expect(component.displayValue).toContain('loan');
  }));
  it('rejects removed/ineligible account values without substituting a different account', fakeAsync(() => {
    host.control.setValue(1);
    host.accounts = host.accounts.slice(1);
    fixture.detectChanges();
    tick();
    expect(host.control.value).toBe(1);
    expect(host.control.hasError('accountSelection')).toBe(true);
    component.select({ value: 900, disabled: false } as any);
    expect(host.control.value).toBe(1);
  }));
  it('does not select disabled options by paste, mouse or programmatic form assignment', () => {
    input('00330', true);
    expect(host.control.value).toBeNull();
    component.select(component.options[2]);
    expect(host.control.value).toBeNull();
    host.control.setValue(3);
    expect(host.control.invalid).toBe(true);
  });
  it('respects both form disabling and a parent workflow fieldset lock', () => {
    host.control.setValue(1);
    host.control.disable();
    component.clear();
    input('00220', true);
    expect(host.control.value).toBe(1);
    host.control.enable();
    host.locked = true;
    fixture.detectChanges();
    component.select(component.options[1]);
    component.clear();
    expect(host.control.value).toBe(1);
  });
  it('keeps original object values for callers that select an object', () => {
    host.objects = true;
    fixture.detectChanges();
    input('00110', true);
    expect(host.control.value).toBe(host.accounts[0]);
  });
  it('supports independent multiple selection without losing earlier choices while searching', () => {
    host.multiple = true;
    host.control.setValue([]);
    fixture.detectChanges();
    input('00110', true);
    input('00220', true);
    expect(host.control.value).toEqual([1, 2]);
    component.select(component.options[0]);
    expect(host.control.value).toEqual([2]);
  });
  it('uses keyboard selection, skips disabled options and prevents accidental form submission', fakeAsync(() => {
    input('synthetic');
    component.keydown(new KeyboardEvent('keydown', { key: 'ArrowDown' }));
    tick();
    const event = new KeyboardEvent('keydown', { key: 'Enter', cancelable: true });
    component.keydown(event);
    expect(event.defaultPrevented).toBe(true);
    expect(host.control.value).toBe(1);
    expect(component.open).toBe(false);
  }));
  it('Escape closes without changing the confirmed account; form reset clears the label', () => {
    input('00110', true);
    component.show();
    component.keydown(new KeyboardEvent('keydown', { key: 'Escape' }));
    expect(host.control.value).toBe(1);
    expect(component.open).toBe(false);
    host.control.reset();
    fixture.detectChanges();
    expect(component.displayValue).toBe('');
  });
  it('searches all supplied options beyond the first visible page', () => {
    host.accounts = Array.from({ length: 130 }, (_, i) => ({
      id: i + 1,
      code: `A${i}`,
      name: `Account ${i}`,
      currency: 'NGN',
      disabled: false,
    }));
    fixture.detectChanges();
    input('A129', true);
    expect(host.control.value).toBe(130);
  });
  it('permits an empty optional selector and marks required choices invalid on clear', () => {
    host.required = false;
    fixture.detectChanges();
    component.clear();
    expect(host.control.valid).toBe(true);
    host.required = true;
    fixture.detectChanges();
    input('00110', true);
    component.clear();
    expect(host.control.invalid).toBe(true);
  });
});
