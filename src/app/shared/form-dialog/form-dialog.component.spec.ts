import { ComponentFixture, TestBed } from '@angular/core/testing';
import { NoopAnimationsModule } from '@angular/platform-browser/animations';
import { MatDialogRef, MAT_DIALOG_DATA } from '@angular/material/dialog';
import { Subject } from 'rxjs';
import { SharedModule } from '../shared.module';
import { TextareaBase } from './formfield/model/textarea-base';
import { FormDialogComponent } from './form-dialog.component';

describe('FormDialogComponent', () => {
  let component: FormDialogComponent;
  let fixture: ComponentFixture<FormDialogComponent>;
  let response: Subject<any>;
  let dialog: any;
  let submit: jasmine.Spy;

  beforeEach(async () => {
    response = new Subject<any>();
    submit = jasmine.createSpy('onSubmit').and.returnValue(response);
    dialog = jasmine.createSpyObj('dialog', ['close', 'updateSize']);
    await TestBed.configureTestingModule({
      imports: [SharedModule, NoopAnimationsModule],
      providers: [
        { provide: MatDialogRef, useValue: dialog },
        {
          provide: MAT_DIALOG_DATA,
          useValue: {
            title: 'Resolve operational alert',
            description: 'Record the investigation outcome.',
            layout: { addButtonText: 'Resolve alert' },
            onSubmit: submit,
            formfields: [new TextareaBase({ controlName: 'note', label: 'Reason', required: true })],
          },
        },
      ],
    }).compileComponents();
    fixture = TestBed.createComponent(FormDialogComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('blocks an empty required reason and gives both actions an icon', () => {
    expect(fixture.nativeElement.querySelector('button[type=submit]').disabled).toBe(true);
    expect(fixture.nativeElement.querySelectorAll('button mifosx-bancro-icon').length).toBe(2);
    component.submit();
    expect(submit).not.toHaveBeenCalled();
  });

  it('cancels without calling the API', () => {
    fixture.nativeElement.querySelector('button[type=button]').click();
    expect(dialog.close).toHaveBeenCalled();
    expect(submit).not.toHaveBeenCalled();
  });

  it('blocks duplicate submission and closes only after success', () => {
    component.form.patchValue({ note: 'Checked the synthetic alert' });
    component.submit();
    component.submit();
    fixture.detectChanges();
    expect(submit).toHaveBeenCalledTimes(1);
    expect(fixture.nativeElement.querySelector('button[type=button]').disabled).toBe(true);
    expect(dialog.close).not.toHaveBeenCalled();
    response.next({ id: 'saved' });
    expect(dialog.close).toHaveBeenCalledTimes(1);
  });

  it('keeps the note and blocks blind retry after an uncertain server outcome', () => {
    component.form.patchValue({ note: 'Keep this investigation note' });
    component.submit();
    response.error({ error: { message: 'Service unavailable. Try again.' } });
    fixture.detectChanges();
    expect(dialog.close).not.toHaveBeenCalled();
    expect(component.form.value.note).toBe('Keep this investigation note');
    expect(fixture.nativeElement.querySelector('[role=alert]').textContent).toContain('outcome is unconfirmed');
    expect(fixture.nativeElement.querySelector('button[type=submit]').disabled).toBe(true);
  });
});
