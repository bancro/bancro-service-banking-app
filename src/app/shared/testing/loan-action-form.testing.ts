import { TestBed } from '@angular/core/testing';
import { ActivatedRoute, Router } from '@angular/router';
import { of } from 'rxjs';
import { SharedModule } from 'app/shared/shared.module';
import { LoansService } from 'app/loans/loans.service';
import { SettingsService } from 'app/settings/settings.service';
import { AuthenticationService } from 'app/core/authentication/authentication.service';

export function loanActionFormTests(type: any, formName: string, dateField: string, method: string, command: string) {
  let fixture: any;
  let component: any;
  let service: any;
  let source: any;
  const businessDate = new Date(2026, 11, 3);
  beforeEach(async () => {
    service = { [method]: jasmine.createSpy(method).and.returnValue(of({ resourceId: 26 })) };
    await TestBed.configureTestingModule({
      imports: [SharedModule],
      declarations: [type],
      providers: [
        { provide: ActivatedRoute, useValue: { snapshot: { params: { loanId: '26' } } } },
        { provide: LoansService, useValue: service },
        {
          provide: SettingsService,
          useValue: { businessDate, language: { code: 'en' }, dateFormat: 'dd MMMM yyyy', decimals: 2 },
        },
        { provide: AuthenticationService, useValue: { getCredentials: () => ({ permissions: ['ALL_FUNCTIONS'] }) } },
      ],
    }).compileComponents();
    spyOn(TestBed.inject(Router), 'navigate').and.returnValue(Promise.resolve(true));
    fixture = TestBed.createComponent(type);
    component = fixture.componentInstance;
    source = {
      date: '2026-12-03',
      amount: 25,
      type: { code: 'loanTransactionType.creditBalanceRefund' },
      loanOfficerId: 4,
      loanOfficerOptions: [{ id: 7, displayName: 'Synthetic officer' }],
      chargeOffReasonOptions: [],
      fixedEmiAmount: 10,
    };
    component.dataObject = source;
    fixture.detectChanges();
  });

  it('renders with actual parent inputs and uses a date within the banking day', () => {
    expect(fixture.nativeElement.querySelector('form')).toBeTruthy();
    const date = component[formName].get(dateField).value;
    expect(date instanceof Date).toBe(true);
    expect([date.getFullYear(), date.getMonth(), date.getDate()]).toEqual([
      businessDate.getFullYear(),
      businessDate.getMonth(),
      businessDate.getDate(),
    ]);
    expect(service[method]).not.toHaveBeenCalled();
  });

  it('does not submit a missing required date', () => {
    component[formName].get(dateField).setValue(null);
    component.submit();
    expect(service[method]).not.toHaveBeenCalled();
  });

  it('formats only the request copy and retains the date control and parent input', () => {
    const before = JSON.stringify(source);
    const form = component[formName];
    if (form.get('toLoanOfficerId')) {
      form.get('toLoanOfficerId').setValue(7);
    }
    form.get(dateField).setValue(new Date(2026, 11, 3));
    fixture.detectChanges();
    expect(form.valid).toBe(true);
    component.submit();
    expect(service[method].calls.count()).toBe(1);
    const args = service[method].calls.mostRecent().args;
    expect(args[0]).toBe('26');
    const body = method === 'loanActionButtons' ? args[2] : args[1];
    expect(method === 'loanActionButtons' ? args[1] : args[2]).toBe(command);
    expect(body[dateField]).toBe('03 December 2026');
    expect(body.locale).toBe('en');
    expect(body.dateFormat).toBe('dd MMMM yyyy');
    expect(form.value[dateField] instanceof Date).toBe(true);
    expect(JSON.stringify(source)).toBe(before);
  });
}
