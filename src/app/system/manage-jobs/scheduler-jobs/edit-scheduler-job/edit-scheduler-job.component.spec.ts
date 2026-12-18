import { CommonModule } from '@angular/common';
import { NO_ERRORS_SCHEMA } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ReactiveFormsModule } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { RouterTestingModule } from '@angular/router/testing';
import { of, Subject } from 'rxjs';
import { AuthenticationService } from 'app/core/authentication/authentication.service';
import { SystemService } from 'app/system/system.service';
import { EditSchedulerJobComponent } from './edit-scheduler-job.component';

describe('Scheduler editor', () => {
  let fixture: ComponentFixture<EditSchedulerJobComponent>;
  let component: EditSchedulerJobComponent;
  let save: Subject<any>;
  let service: any;
  let navigate: jasmine.Spy;
  let permissions: string[];
  beforeEach(async () => {
    save = new Subject();
    permissions = ['UPDATE_SCHEDULER'];
    service = { updateScheduler: jasmine.createSpy().and.returnValue(save) };
    await TestBed.configureTestingModule({
      imports: [CommonModule, ReactiveFormsModule, RouterTestingModule],
      declarations: [EditSchedulerJobComponent],
      providers: [
        { provide: SystemService, useValue: service },
        { provide: AuthenticationService, useValue: { getCredentials: () => ({ permissions }) } },
        {
          provide: ActivatedRoute,
          useValue: {
            data: of({
              jobSelected: { jobId: 37, displayName: 'Daily report', cronExpression: '0 0 1 * * ?', active: false },
            }),
          },
        },
      ],
      schemas: [NO_ERRORS_SCHEMA],
    }).compileComponents();
    navigate = spyOn(TestBed.inject(Router), 'navigate').and.returnValue(Promise.resolve(true));
    fixture = TestBed.createComponent(EditSchedulerJobComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });
  it('renders native labelled fields and icons without Material form fields', () => {
    expect(fixture.nativeElement.querySelector('input#scheduler-name').value).toBe('Daily report');
    expect(fixture.nativeElement.querySelectorAll('mat-form-field').length).toBe(0);
    expect(fixture.nativeElement.querySelector('button[type="submit"] mifosx-bancro-icon')).toBeTruthy();
  });
  it('rejects blank names and malformed cron field counts', () => {
    component.jobForm.patchValue({ displayName: '   ', cronExpression: '* *' });
    component.submit();
    fixture.detectChanges();
    expect(service.updateScheduler).not.toHaveBeenCalled();
    expect(fixture.nativeElement.textContent).toContain('Enter a six- or seven-field schedule');
  });
  it('submits the correct job once and navigates only after successful save', () => {
    component.jobForm.patchValue({ displayName: ' Updated report ', active: true });
    component.submit();
    component.submit();
    expect(service.updateScheduler).toHaveBeenCalledWith(37, {
      displayName: 'Updated report',
      cronExpression: '0 0 1 * * ?',
      active: true,
    });
    expect(navigate).not.toHaveBeenCalled();
    save.next({});
    save.complete();
    expect(navigate).toHaveBeenCalled();
    expect(component.saving).toBe(false);
  });
  it('keeps entered values and shows a recoverable save error', () => {
    component.jobForm.patchValue({ displayName: 'Retained value' });
    component.submit();
    save.error(new Error('offline'));
    fixture.detectChanges();
    expect(component.jobForm.value.displayName).toBe('Retained value');
    expect(component.saving).toBe(false);
    expect(navigate).not.toHaveBeenCalled();
    expect(fixture.nativeElement.querySelector('[role="alert"]').textContent).toContain('could not be saved');
  });
  it('blocks read-only submission and prevents navigation after leaving the editor', () => {
    permissions = ['READ_SCHEDULER'];
    component.submit();
    expect(service.updateScheduler).not.toHaveBeenCalled();
    permissions = ['UPDATE_SCHEDULER'];
    component.submit();
    fixture.destroy();
    save.next({});
    expect(navigate).not.toHaveBeenCalled();
  });
});
