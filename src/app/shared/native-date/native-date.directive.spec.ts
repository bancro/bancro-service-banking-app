import { Component, ChangeDetectionStrategy } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { FormControl, ReactiveFormsModule } from '@angular/forms';
import { NativeDateDirective } from './native-date.directive';

@Component({
  template: '<input type="date" mifosxNativeDate [nativeMin]="min" [nativeMax]="max" [formControl]="control">',
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: false,
})
class NativeDateHostComponent {
  control = new FormControl(new Date(2026, 11, 4));
  min = new Date(2000, 0, 1);
  max = new Date(2026, 11, 4);
}

describe('Native calendar date control', () => {
  let fixture: ComponentFixture<NativeDateHostComponent>;
  let input: HTMLInputElement;
  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [ReactiveFormsModule],
      declarations: [NativeDateHostComponent, NativeDateDirective],
    });
    fixture = TestBed.createComponent(NativeDateHostComponent);
    fixture.detectChanges();
    input = fixture.nativeElement.querySelector('input');
  });

  it('preserves local calendar dates in both directions without parsing UTC midnight', () => {
    expect(input.value).toBe('2026-12-04');
    input.value = '2026-12-03';
    input.dispatchEvent(new Event('input'));
    const value = fixture.componentInstance.control.value;
    expect([value.getFullYear(), value.getMonth(), value.getDate(), value.getHours()]).toEqual([2026, 11, 3, 0]);
    input.dispatchEvent(new Event('blur'));
    expect(fixture.componentInstance.control.touched).toBe(true);
  });

  it('validates the full business-date range and updates it when the boundary changes', () => {
    const host = fixture.componentInstance;
    host.control.setValue(new Date(1999, 11, 31));
    expect(host.control.hasError('nativeDateMin')).toBe(true);
    host.control.setValue(new Date(2026, 11, 5));
    expect(host.control.hasError('nativeDateMax')).toBe(true);
    host.max = new Date(2026, 11, 5);
    fixture.detectChanges();
    expect(host.control.valid).toBe(true);
    expect(input.max).toBe('2026-12-05');
    host.control.setValue(new Date('invalid'));
    expect(host.control.hasError('nativeDate')).toBe(true);
  });

  it('propagates cleared and disabled states', () => {
    input.value = '';
    input.dispatchEvent(new Event('input'));
    expect(fixture.componentInstance.control.value).toBeNull();
    fixture.componentInstance.control.disable();
    expect(input.disabled).toBe(true);
  });
});

@Component({
  template:
    '<input type="datetime-local" step="1" mifosxNativeDate [nativeIncludeTime]="true" [nativeMin]="min" [nativeMax]="max" [formControl]="control">',
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: false,
})
class NativeDateTimeHostComponent {
  control = new FormControl(new Date(2026, 11, 4, 10, 30, 15));
  min = new Date(2026, 11, 4, 10, 0, 0);
  max = new Date(2026, 11, 4, 11, 0, 0);
}

describe('Native local date and time control', () => {
  it('retains seconds and enforces time bounds on the same calendar day', () => {
    TestBed.configureTestingModule({
      imports: [ReactiveFormsModule],
      declarations: [NativeDateTimeHostComponent, NativeDateDirective],
    });
    const fixture = TestBed.createComponent(NativeDateTimeHostComponent);
    fixture.detectChanges();
    const input: HTMLInputElement = fixture.nativeElement.querySelector('input');
    const control = fixture.componentInstance.control;
    expect(input.value).toBe('2026-12-04T10:30:15');
    input.value = '2026-12-04T09:59:59';
    input.dispatchEvent(new Event('input'));
    expect(control.hasError('nativeDateMin')).toBe(true);
    input.value = '2026-12-04T11:00:01';
    input.dispatchEvent(new Event('input'));
    expect(control.hasError('nativeDateMax')).toBe(true);
    input.value = '2026-12-04T10:15:45';
    input.dispatchEvent(new Event('input'));
    expect(control.valid).toBe(true);
    expect([control.value.getHours(), control.value.getMinutes(), control.value.getSeconds()]).toEqual([10, 15, 45]);
  });
});
