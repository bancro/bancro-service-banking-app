import { ComponentFixture, TestBed, waitForAsync } from '@angular/core/testing';
import { of, throwError, Subject } from 'rxjs';
import { HttpErrorResponse } from '@angular/common/http';
import { AuthenticationService } from '../core/authentication/authentication.service';
import { SharedModule } from '../shared/shared.module';
import { TellerWorkstationComponent } from './teller-workstation.component';
import { TellerWorkstationService } from './teller-workstation.service';

describe('Native teller workspace', () => {
  let fixture: ComponentFixture<TellerWorkstationComponent>;
  let service: any;
  beforeEach(waitForAsync(() => {
    service = {
      session: jasmine.createSpy('session').and.returnValue(
        of({
          tellerName: 'Test teller',
          officeName: 'Test office',
          cashierName: 'Test cashier',
          cashierId: 1,
          currencyCode: 'NGN',
          drawer: { allocated: 100, cashIn: 50, cashOut: 10, netCash: 140 },
          paymentTypes: [{ id: 2, name: 'Cash' }],
        }),
      ),
      submitCommand: jasmine.createSpy('submitCommand').and.returnValue(new Subject()),
      withdrawCommand: jasmine.createSpy('withdrawCommand').and.returnValue(new Subject()),
      lookupAccount: jasmine.createSpy('lookupAccount').and.returnValue(new Subject()),
      transactions: () =>
        of([
          {
            transactionReference: 'TEST-ONLY',
            transactionType: 'CASH_DEPOSIT',
            accountNumber: 'TEST-ACCOUNT',
            amount: 50,
            currencyCode: 'NGN',
            status: 'SUCCESS',
          },
        ]),
      commands: () => of([]),
      cashControl: () => of([]),
      tellerEod: () => of(null),
      institutions: () => of([]),
      nibssStatus: () => of(null),
      npsParticipants: () => of([]),
      npsStatus: () => of(null),
    };
    TestBed.configureTestingModule({
      declarations: [TellerWorkstationComponent],
      imports: [SharedModule],
      providers: [
        { provide: TellerWorkstationService, useValue: service },
        {
          provide: AuthenticationService,
          useValue: { getCredentials: () => ({ userId: 1, permissions: ['ALL_FUNCTIONS'] }) },
        },
      ],
      errorOnUnknownElements: true,
      errorOnUnknownProperties: true,
    }).compileComponents();
  }));

  it('renders the active drawer, native transaction fields and every existing action with an icon', () => {
    fixture = TestBed.createComponent(TellerWorkstationComponent);
    fixture.detectChanges();
    const page: HTMLElement = fixture.nativeElement;
    expect(page.querySelector('mat-card, mat-form-field, mat-select, table[mat-table]')).toBeNull();
    expect(page.querySelector('.summary-grid').textContent).toContain('140.00');
    expect(page.querySelector('.transactions-card').textContent).toContain('TEST-ONLY');
    expect(
      Array.from(page.querySelectorAll('button')).every((b) => !!b.querySelector('mifosx-bancro-icon svg use')),
    ).toBe(true);
    expect(fixture.componentInstance.form.controls.paymentTypeId.value).toBe(2);
  });

  it('keeps the unavailable drawer behind supervisor setup and hides transaction entry', () => {
    service.session.and.returnValue(throwError(new HttpErrorResponse({ status: 409 })));
    fixture = TestBed.createComponent(TellerWorkstationComponent);
    fixture.detectChanges();
    const page: HTMLElement = fixture.nativeElement;
    expect(page.querySelector('.setup-card').textContent).toContain('Staff link');
    expect(page.querySelector('.setup-actions a')).toBeTruthy();
    expect(page.querySelector('.transaction-card')).toBeNull();
  });

  it('keeps independent approval review available without a cashier assignment', () => {
    service.session.and.returnValue(throwError(new HttpErrorResponse({ status: 409 })));
    service.commands = () =>
      of([
        {
          id: 'command-qa',
          request_reference: 'PENDING-REVIEW',
          operation_type: 'CASH_DEPOSIT',
          amount: 1,
          currency_code: 'NGN',
          status: 'PENDING_APPROVAL',
          requested_by: 2,
          maker_username: 'maker',
        },
      ]);
    fixture = TestBed.createComponent(TellerWorkstationComponent);
    fixture.detectChanges();
    const page: HTMLElement = fixture.nativeElement;
    expect(page.querySelector('.control-grid').textContent).toContain('PENDING-REVIEW');
    expect(page.querySelector('.control-grid').textContent).toContain('Approve');
    expect(page.querySelector('.transaction-card')).toBeNull();
    expect(page.querySelector('.cash-control-form')).toBeNull();
  });

  it('reports unavailable queues instead of claiming no approvals are waiting', () => {
    service.commands = () => throwError(new HttpErrorResponse({ status: 500 }));
    service.cashControl = () => throwError(new HttpErrorResponse({ status: 500 }));
    fixture = TestBed.createComponent(TellerWorkstationComponent);
    fixture.detectChanges();
    const page: HTMLElement = fixture.nativeElement;
    expect(page.querySelector('.control-grid').textContent).toContain('Transaction approvals could not be loaded');
    expect(page.querySelector('.control-grid').textContent).toContain('Vault cash approvals could not be loaded');
    expect(page.querySelector('.control-grid .empty-state')).toBeNull();
  });
  it('clears the customer immediately when the selected account changes and blocks stale posting', () => {
    fixture = TestBed.createComponent(TellerWorkstationComponent);
    fixture.detectChanges();
    const component = fixture.componentInstance;
    component.form.patchValue({ accountNo: '000001', amount: 10 });
    component.account = { id: 1, accountNo: '000001', clientName: 'Ada', active: true };
    component.form.patchValue({ accountNo: '000002' });
    expect(component.account).toBeNull();
    component.account = { id: 1, accountNo: '000001', clientName: 'Ada', active: true };
    component.post();
    expect(service.submitCommand).not.toHaveBeenCalled();
    expect(component.error).toContain('Confirm the customer account');
  });

  it('blocks same-account transfers and duplicate submissions', () => {
    fixture = TestBed.createComponent(TellerWorkstationComponent);
    fixture.detectChanges();
    const component = fixture.componentInstance;
    component.form.patchValue({
      operation: 'INTERNAL_TRANSFER',
      accountNo: '000001',
      destinationAccountNo: '000001',
      amount: 10,
    });
    component.account = { id: 1, accountNo: '000001', active: true };
    component.destinationAccount = { id: 1, accountNo: '000001', active: true };
    component.post();
    expect(service.submitCommand).not.toHaveBeenCalled();
    expect(component.error).toContain('different');
    component.form.patchValue({ destinationAccountNo: '000002' });
    component.destinationAccount = { id: 2, accountNo: '000002', active: true };
    component.post();
    component.post();
    expect(service.submitCommand.calls.count()).toBe(1);
    expect(service.submitCommand.calls.mostRecent().args[1]).toEqual({
      amount: 10,
      narration: '',
      fromAccountNo: '000001',
      toAccountNo: '000002',
    });
  });

  it('cancels a balance refresh when the user changes the account', () => {
    fixture = TestBed.createComponent(TellerWorkstationComponent);
    fixture.detectChanges();
    const response = new Subject<any>();
    service.lookupAccount.and.returnValue(response);
    const component = fixture.componentInstance;
    component.form.patchValue({ accountNo: '000001' });
    component.lookupSource();
    expect(response.observers.length).toBe(1);
    component.form.patchValue({ accountNo: '' });
    expect(response.observers.length).toBe(0);
    response.next({ id: 1, accountNo: '000001', clientName: 'Old customer' });
    expect(component.account).toBeNull();
  });

  it('requires a withdrawal reason, prevents duplicate requests and keeps failures in the popup', () => {
    fixture = TestBed.createComponent(TellerWorkstationComponent);
    fixture.detectChanges();
    const component = fixture.componentInstance;
    component.commandReview = { id: 'approved-1', requested_by: 1, status: 'APPROVED' };
    component.commandAction = 'WITHDRAW';
    component.commandDialog = { close: jasmine.createSpy('close'), disableClose: false } as any;
    component.commandNote = ' ';
    component.saveCommandDecision();
    expect(service.withdrawCommand).not.toHaveBeenCalled();
    expect(component.commandError).toContain('reason');
    const response = new Subject();
    service.withdrawCommand.and.returnValue(response);
    component.commandNote = 'Banking date changed';
    component.saveCommandDecision();
    component.saveCommandDecision();
    expect(service.withdrawCommand.calls.count()).toBe(1);
    expect(service.withdrawCommand).toHaveBeenCalledWith('approved-1', 'Banking date changed');
    response.error(new HttpErrorResponse({ status: 409, error: { defaultUserMessage: 'Already executing' } }));
    expect(component.commandError).toContain('Already executing');
    expect(component.commandDialog.close).not.toHaveBeenCalled();
    expect(component.commandBusy.has('approved-1')).toBe(false);
    component.eodReport = { awaitingExecution: 1 };
    service.tellerEod = () => of({ awaitingExecution: 0 });
    service.withdrawCommand.and.returnValue(of({ status: 'WITHDRAWN', request_reference: 'LOCAL-QA' }));
    component.saveCommandDecision();
    expect(component.commandDialog.close).toHaveBeenCalled();
    expect(component.eodReport.awaitingExecution).toBe(0);
  });

  it('separates pending review from approved and executing requests in end-of-day controls', () => {
    service.tellerEod = () => of({ pendingApprovals: 2, awaitingExecution: 3, executing: 1 });
    fixture = TestBed.createComponent(TellerWorkstationComponent);
    fixture.detectChanges();
    const text = fixture.nativeElement.querySelector('.eod-card').textContent;
    expect(text).toContain('Pending approvals');
    expect(text).toContain('Awaiting execution');
    expect(text).toContain('Executing');
  });
});
