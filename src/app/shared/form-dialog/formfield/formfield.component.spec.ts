import { ComponentFixture, TestBed } from '@angular/core/testing';
import { SharedModule } from '../../shared.module';
import { FormfieldComponent } from './formfield.component';
import { UntypedFormControl, UntypedFormGroup, Validators } from '@angular/forms';
import { FormfieldBase } from './model/formfield-base';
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
});
