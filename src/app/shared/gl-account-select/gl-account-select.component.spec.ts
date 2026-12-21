import { Component, ChangeDetectionStrategy } from '@angular/core';
import { ComponentFixture, TestBed, fakeAsync, tick } from '@angular/core/testing';
import { CommonModule } from '@angular/common';
import { OverlayModule, OverlayContainer } from '@angular/cdk/overlay';
import { FormControl, ReactiveFormsModule, Validators } from '@angular/forms';
import { By } from '@angular/platform-browser';
import { IconsModule } from '../icons.module';
import { GlAccountSelectComponent } from './gl-account-select.component';

@Component({
  template:
    '<mifosx-gl-account-select label="Debit account" [required]="true" [accounts]="accounts" [locked]="locked" [formControl]="control"></mifosx-gl-account-select>',
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: false,
})
class HostComponent {
  control = new FormControl(null, Validators.required);
  locked = false;
  accounts = [
    { id: 1, glCode: '00110', name: 'Cash control' },
    { id: 2, glCode: '00220', name: 'WHT payable' },
  ];
}

describe('Searchable GL account selection', () => {
  let fixture: ComponentFixture<HostComponent>;
  let host: HostComponent;
  let component: GlAccountSelectComponent;
  let overlay: OverlayContainer;
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [CommonModule, ReactiveFormsModule, OverlayModule, IconsModule],
      declarations: [HostComponent, GlAccountSelectComponent],
    }).compileComponents();
    fixture = TestBed.createComponent(HostComponent);
    host = fixture.componentInstance;
    overlay = TestBed.inject(OverlayContainer);
    fixture.detectChanges();
    component = fixture.debugElement.query(By.directive(GlAccountSelectComponent)).componentInstance;
  });
  afterEach(() => overlay.ngOnDestroy());
  function search(text: string) {
    const input: HTMLInputElement = fixture.nativeElement.querySelector('input');
    input.value = text;
    input.dispatchEvent(new InputEvent('input', { inputType: 'insertFromPaste' }));
    fixture.detectChanges();
  }
  it('keeps overlay width stable during rendering and updates it on resize', () => {
    let width = 308;
    spyOn(component.origin.elementRef.nativeElement, 'getBoundingClientRect').and.callFake(() => ({ width }));
    component.show();
    expect(component.overlayWidth).toBe(308);
    width = 293;
    expect(() => fixture.detectChanges()).not.toThrow();
    expect(component.overlayWidth).toBe(308);
    component.updateOverlayWidth();
    fixture.detectChanges();
    expect(component.overlayWidth).toBe(293);
  });
  it('resolves a pasted exact GL code, preserving leading zeroes and the numeric form ID', () => {
    search(' 00220 ');
    expect(host.control.value).toBe(2);
    expect(component.query).toBe('00220 · WHT payable');
    expect(host.control.valid).toBe(true);
  });
  it('searches names case-insensitively and requires selection for partial matches', () => {
    search('PAYABLE');
    expect(component.filtered.map((a) => a.id)).toEqual([2]);
    expect(host.control.invalid).toBe(true);
    const option = overlay.getContainerElement().querySelector('[role=option]') as HTMLElement;
    option.click();
    expect(host.control.value).toBe(2);
  });
  it('invalidates a stale selected ID when the user changes the search text', () => {
    host.control.setValue(1);
    search('does not exist');
    expect(host.control.value).toBeNull();
    expect(host.control.invalid).toBe(true);
    expect(overlay.getContainerElement().textContent).toContain('No matching GL accounts');
  });
  it('does not guess between duplicate exact codes', () => {
    host.accounts = [...host.accounts, { id: 3, glCode: '00110', name: 'Other account' }];
    fixture.detectChanges();
    search('00110');
    expect(host.control.value).toBeNull();
    expect(component.filtered.length).toBe(2);
  });
  it('does not prematurely choose a code while the user is typing a longer code', () => {
    host.accounts = [
      { id: 1, glCode: '100', name: 'First' },
      { id: 2, glCode: '1000', name: 'Second' },
    ];
    fixture.detectChanges();
    component.search('100');
    expect(host.control.value).toBeNull();
    component.search('1000');
    component.keydown(new KeyboardEvent('keydown', { key: 'Enter' }));
    expect(host.control.value).toBe(2);
  });
  it('restores a programmatically selected rule account when options arrive later', () => {
    host.accounts = [];
    fixture.detectChanges();
    host.control.setValue(2);
    host.accounts = [{ id: 2, glCode: '00220', name: 'WHT payable' }];
    fixture.detectChanges();
    expect(component.query).toBe('00220 · WHT payable');
    expect(host.control.value).toBe(2);
  });
  it('resets the selection with the parent form', () => {
    search('00110');
    host.control.reset();
    fixture.detectChanges();
    expect(component.query).toBe('');
    expect(host.control.value).toBeNull();
  });
  it('makes every supplied eligible account searchable, beyond the first page', () => {
    host.accounts = Array.from({ length: 125 }, (_, i) => ({ id: i + 1, glCode: `GL${i}`, name: `Account ${i}` }));
    fixture.detectChanges();
    search('GL124');
    expect(host.control.value).toBe(125);
  });
  it('uses arrow/Enter keys without submitting the containing form', fakeAsync(() => {
    search('payable');
    const down = new KeyboardEvent('keydown', { key: 'ArrowDown', cancelable: true });
    component.keydown(down);
    fixture.detectChanges();
    tick();
    const enter = new KeyboardEvent('keydown', { key: 'Enter', cancelable: true });
    component.keydown(enter);
    expect(enter.defaultPrevented).toBe(true);
    expect(host.control.value).toBe(2);
    expect(component.open).toBe(false);
  }));
  it('closes with Escape and retains the selected value', () => {
    search('00110');
    component.show();
    component.keydown(new KeyboardEvent('keydown', { key: 'Escape' }));
    expect(component.open).toBe(false);
    expect(host.control.value).toBe(1);
  });
  it('prevents changes while disabled by the form', () => {
    host.control.setValue(1);
    host.control.disable();
    component.search('00220');
    component.select(host.accounts[1]);
    component.clear();
    expect(host.control.value).toBe(1);
  });
  it('prevents changes while the posting workflow is locked', () => {
    host.control.setValue(1);
    host.locked = true;
    fixture.detectChanges();
    component.search('00220');
    component.select(host.accounts[1]);
    component.clear();
    expect(host.control.value).toBe(1);
  });
  it('cannot select an account outside the supplied eligible options', () => {
    component.select({ id: 999, glCode: 'UNAUTHORIZED', name: 'Excluded' });
    expect(host.control.value).toBeNull();
  });
});
