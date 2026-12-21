import { ComponentFixture, TestBed } from '@angular/core/testing';
import { SharedModule } from '../../shared.module';
import { FormfieldComponent } from './formfield.component';
import { UntypedFormControl, UntypedFormGroup, Validators } from '@angular/forms';
import { FormfieldBase } from './model/formfield-base';
import { SelectBase } from './model/select-base';
describe('FormfieldComponent', () => {
  let component: FormfieldComponent;
  let fixture: ComponentFixture<FormfieldComponent>;
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [SharedModule],

      errorOnUnknownElements: true,
      errorOnUnknownProperties: true,
    }).compileComponents();
    fixture = TestBed.createComponent(FormfieldComponent);
    component = fixture.componentInstance;
    component.formfield = new FormfieldBase({
      controlType: 'input',
      controlName: 'reference',
      label: 'Reference',
      required: true,
      maxLength: 20,
    });
    component.form = new UntypedFormGroup({ reference: new UntypedFormControl('', Validators.required) });
    fixture.detectChanges();
  });
  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('uses searchable code/name choices in product accounting mapping popups', async () => {
    component.formfield = new SelectBase({
      controlName: 'fundSourceAccountId',
      label: 'Fund source',
      required: true,
      options: { value: 'id', label: 'name', data: [{ id: 42, glCode: '00420', name: 'Synthetic clearing' }] },
    });
    component.form = new UntypedFormGroup({ fundSourceAccountId: new UntypedFormControl(null, Validators.required) });
    fixture.detectChanges();
    await fixture.whenStable();
    fixture.detectChanges();
    const input: HTMLInputElement = fixture.nativeElement.querySelector('input[role=combobox]');
    expect(input).toBeTruthy();
    input.value = '00420';
    input.dispatchEvent(new InputEvent('input', { inputType: 'insertFromPaste' }));
    fixture.detectChanges();
    expect(component.form.value.fundSourceAccountId).toBe(42);
    expect(component.form.valid).toBe(true);
  });

  it('binds entered text to the supplied form and preserves required validation', () => {
    expect(component.form.valid).toBe(false);
    const input = fixture.nativeElement.querySelector('input');
    expect(input.maxLength).toBe(20);
    input.value = 'TEST-REFERENCE';
    input.dispatchEvent(new Event('input'));
    fixture.detectChanges();
    expect(component.form.value.reference).toBe('TEST-REFERENCE');
    expect(component.form.valid).toBe(true);
  });
  it('groups popup amounts while preserving the decimal payload and invalid-entry feedback', () => {
    component.formfield = new FormfieldBase({
      controlType: 'input',
      controlName: 'amount',
      label: 'Amount',
      required: true,
    });
    component.form = new UntypedFormGroup({ amount: new UntypedFormControl('', Validators.required) });
    fixture.detectChanges();
    const input: HTMLInputElement = fixture.nativeElement.querySelector('input');
    input.value = '1234567.50';
    input.dispatchEvent(new Event('input'));
    fixture.detectChanges();
    expect(input.value).toBe('1,234,567.50');
    expect(component.form.value.amount).toBe('1234567.50');
    expect(component.form.valid).toBe(true);
    input.value = '12.3.4';
    input.dispatchEvent(new Event('input'));
    input.dispatchEvent(new Event('blur'));
    fixture.detectChanges();
    expect(component.form.controls.amount.hasError('amountFormat')).toBe(true);
    expect(fixture.nativeElement.textContent).toContain('Enter a valid amount');
  });
});
