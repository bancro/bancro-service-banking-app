import { ComponentFixture, TestBed, waitForAsync } from '@angular/core/testing';
import { ActivatedRoute, Router } from '@angular/router';
import { of, Subject, throwError } from 'rxjs';
import { SharedModule } from '../../../shared/shared.module';
import { AuthenticationService } from '../../../core/authentication/authentication.service';
import { SettingsService } from '../../../settings/settings.service';
import { OrganizationService } from '../../organization.service';
import { CreateTellerComponent } from './create-teller.component';

describe('Native create teller form', () => {
  let fixture: ComponentFixture<CreateTellerComponent>;
  let save: jasmine.Spy;
  let permissions: string[];
  beforeEach(waitForAsync(() => {
    save = jasmine.createSpy('createTeller').and.returnValue(new Subject<any>());
    permissions = ['ALL_FUNCTIONS'];
    TestBed.configureTestingModule({
      imports: [SharedModule],
      declarations: [CreateTellerComponent],
      providers: [
        {
          provide: ActivatedRoute,
          useFactory: (router: Router) => ({
            ...router.routerState.root,
            data: of({
              offices: [{ id: 1, name: 'Head Office' }],
              teller: {
                id: 9,
                name: 'Main teller',
                description: 'Counter',
                officeId: 1,
                startDate: [2026, 1, 1],
                endDate: null as string | null,
                status: 'ACTIVE',
              },
            }),
          }),
          deps: [Router],
        },
        {
          provide: SettingsService,
          useValue: { maxFutureDate: new Date(2030, 11, 31), language: { code: 'en' }, dateFormat: 'yyyy-MM-dd' },
        },
        { provide: OrganizationService, useValue: { createTeller: save } },
        { provide: AuthenticationService, useValue: { getCredentials: () => ({ permissions }) } },
      ],
      errorOnUnknownElements: true,
      errorOnUnknownProperties: true,
    }).compileComponents();
  }));
  beforeEach(() => {
    fixture = TestBed.createComponent(CreateTellerComponent);
    fixture.detectChanges();
  });
  const fill = () => {
    fixture.componentInstance.tellerForm.patchValue({
      name: 'Main teller',
      officeId: 1,
      description: 'Counter',
      startDate: new Date(2026, 0, 1),
      endDate: null as string | null,
      status: 300,
    });
    fixture.detectChanges();
  };
  it('renders native date/select controls and preserves the office restriction', () => {
    const page: HTMLElement = fixture.nativeElement;
    expect(page.querySelector('mat-form-field, mat-select, mat-card')).toBeNull();
    expect(page.querySelectorAll('input[type=date]').length).toBe(2);
    expect((page.querySelector('#teller-office') as HTMLSelectElement).disabled).toBe(false);
  });
  it('rejects invalid required fields and end dates before the start date', () => {
    fill();
    const form = fixture.componentInstance.tellerForm;
    form.patchValue({ name: '' });
    fixture.detectChanges();
    fixture.componentInstance.submit();
    expect(save).not.toHaveBeenCalled();
    fill();
    form.patchValue({ endDate: new Date(2025, 11, 31) });
    fixture.detectChanges();
    expect(form.invalid).toBe(true);
    fixture.componentInstance.submit();
    expect(save).not.toHaveBeenCalled();
  });
  it('keeps Date values in the form, sends formatted dates and blocks duplicate submission', () => {
    fill();
    fixture.componentInstance.submit();
    fixture.componentInstance.submit();
    expect(save.calls.count()).toBe(1);
    const data = save.calls.mostRecent().args[0];
    expect(data.startDate).toBe('2026-01-01');
    expect(data.officeId).toBe(1);
    expect(data.status).toBe(300);
    expect(fixture.componentInstance.tellerForm.value.startDate instanceof Date).toBe(true);
    expect(fixture.componentInstance.saving).toBe(true);
  });
  it('retains entered values after a save error so the user can retry', () => {
    save.and.returnValue(throwError({ status: 400 }));
    fill();
    fixture.componentInstance.submit();
    fixture.detectChanges();
    expect(fixture.componentInstance.saving).toBe(false);
    expect(fixture.nativeElement.querySelector('[role=alert]').textContent).toContain('Teller / Create teller');
    expect(fixture.componentInstance.tellerForm.value.name).toBe('Main teller');
  });
  it('does not show the save action without the required permission', () => {
    permissions = ['READ_TELLER'];
    fixture.destroy();
    fixture = TestBed.createComponent(CreateTellerComponent);
    fixture.detectChanges();
    expect(fixture.nativeElement.querySelector('button[type=submit]')).toBeNull();
  });
  it('blocks direct submission after permission removal', () => {
    fill();
    permissions = ['READ_TELLER'];
    fixture.componentInstance.submit();
    expect(save).not.toHaveBeenCalled();
  });
  it('locks an uncertain server result and retains the draft', () => {
    save.and.returnValue(throwError({ status: 500 }));
    fill();
    fixture.componentInstance.submit();
    fixture.componentInstance.submit();
    expect(save.calls.count()).toBe(1);
    expect(fixture.componentInstance.uncertain).toBe(true);
    expect(fixture.componentInstance.tellerForm.value.name).toBe('Main teller');
  });
  it('distinguishes approval pending from a saved teller and blocks resubmission', () => {
    save.and.returnValue(of({ commandId: 123 }));
    fill();
    fixture.componentInstance.submit();
    fixture.componentInstance.submit();
    expect(save.calls.count()).toBe(1);
    expect(fixture.componentInstance.notice).toContain('approvals');
  });
  it('rejects an unexpected success payload', () => {
    save.and.returnValue(of({}));
    fill();
    fixture.componentInstance.submit();
    expect(fixture.componentInstance.uncertain).toBe(true);
  });
});
