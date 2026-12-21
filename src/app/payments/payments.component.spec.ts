import { ComponentFixture, TestBed, waitForAsync, fakeAsync, tick } from '@angular/core/testing';
import { MatDialog } from '@angular/material/dialog';
import { Subject, of } from 'rxjs';
import { SharedModule } from '../shared/shared.module';
import { DirectivesModule } from '../directives/directives.module';
import { AuthenticationService } from '../core/authentication/authentication.service';
import { PaymentsComponent } from './payments.component';
import { PaymentsService } from './payments.service';

describe('Payments workspace and request dialog', () => {
  let fixture: ComponentFixture<PaymentsComponent>;
  let component: PaymentsComponent;
  let service: any;
  let page: Subject<any>;
  let creation: Subject<any>;
  let enquiry: Subject<any>;
  let permissions: string[];
  let userId: number;
  let approval: Subject<any>;
  beforeEach(waitForAsync(() => {
    permissions = ['ALL_FUNCTIONS'];
    userId = 1;
    approval = new Subject();
    page = new Subject();
    creation = new Subject();
    enquiry = new Subject();
    service = {
      listPage: jasmine.createSpy('listPage').and.returnValue(page),
      actionPage: jasmine.createSpy('actionPage').and.returnValue(of({ pageItems: [], totalFilteredRecords: 0 })),
      paymentAction: jasmine.createSpy('paymentAction').and.returnValue(approval),
      requestAction: jasmine.createSpy('requestAction').and.returnValue(creation),
      decideAction: jasmine.createSpy('decideAction').and.returnValue(creation),
      executeAction: jasmine.createSpy('executeAction').and.returnValue(creation),
      providers: () => of([]),
      institutions: () => of([]),
      npsParticipants: () => of([]),
      nibssStatus: () => of({ mode: 'SIMULATOR', message: 'No live traffic' }),
      npsStatus: () => of({ mode: 'SIMULATOR', message: 'No live traffic' }),
      create: jasmine.createSpy('create').and.returnValue(creation),
      approval: jasmine.createSpy('approval').and.returnValue(approval),
      decide: jasmine.createSpy('decide').and.returnValue(creation),
      nameEnquiry: jasmine.createSpy('nameEnquiry').and.returnValue(enquiry),
    };
    TestBed.configureTestingModule({
      declarations: [PaymentsComponent],
      imports: [SharedModule, DirectivesModule],
      providers: [
        { provide: PaymentsService, useValue: service },
        { provide: AuthenticationService, useValue: { getCredentials: () => ({ permissions, userId }) } },
      ],
      errorOnUnknownElements: true,
      errorOnUnknownProperties: true,
    }).compileComponents();
  }));
  beforeEach(() => {
    fixture = TestBed.createComponent(PaymentsComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });
  afterEach(() => {
    TestBed.inject(MatDialog).closeAll();
    fixture.destroy();
  });
  function completePage(total: number = 31) {
    page.next({ totalFilteredRecords: total, pageItems: [] });
    fixture.detectChanges();
  }
  it('shows customer-confirmed NIP payments without an approval button', () => {
    page.next({
      totalFilteredRecords: 1,
      pageItems: [
        {
          id: 'mobile-1',
          transactionReference: 'MOBILE-1',
          rail: 'NIP',
          channel: 'MOBILE_NIP',
          approvalStatus: 'CUSTOMER_AUTHORIZED',
          status: 'SUCCESS',
          amount: 125.5,
          currencyCode: 'NGN',
          coreDebitTransactionId: 101,
          destinationName: 'Synthetic beneficiary',
        },
      ],
    });
    fixture.detectChanges();
    expect(fixture.nativeElement.textContent).toContain('Customer confirmed · NIP simulator');
    expect(fixture.nativeElement.querySelector('[aria-label="Review approval for MOBILE-1"]')).toBeNull();
  });
  function validRequest() {
    component.form.patchValue({
      destinationAccount: '1234567890',
      destinationName: 'Test beneficiary',
      amount: 12.5,
      idempotencyKey: 'test-key',
    });
  }
  function openDialog() {
    fixture.nativeElement.querySelector('.page-actions button').click();
    fixture.detectChanges();
    tick();
    fixture.detectChanges();
    expect(document.querySelector('.bancro-payment-dialog [role="dialog"]')).toBeTruthy();
  }
  it('loads backend pages and displays the full filtered total', () => {
    expect(service.listPage).toHaveBeenCalledWith('', '', 0, 10);
    completePage();
    expect(fixture.nativeElement.textContent).toContain('31 matching payments');
    fixture.nativeElement.querySelector('button[aria-label="Next page"]').click();
    expect(service.listPage).toHaveBeenCalledWith('', '', 10, 10);
  });
  it('cancels stale page requests and resets the offset on a filter change', () => {
    const previous = page;
    page = new Subject();
    service.listPage.and.returnValue(page);
    component.pageIndex = 4;
    component.statusFilter = 'SUCCESS';
    component.railFilter = 'NIP';
    component.load(true);
    expect(previous.observers.length).toBe(0);
    expect(service.listPage).toHaveBeenCalledWith('SUCCESS', 'NIP', 0, 10);
    previous.next({ pageItems: [{ id: 'stale' }], totalFilteredRecords: 99 });
    expect(component.total).toBe(0);
    page.next({ pageItems: [], totalFilteredRecords: 0 });
    expect(component.loading).toBe(false);
  });
  it('shows a load failure and retry instead of claiming there are no results', () => {
    page.error({ status: 500 });
    fixture.detectChanges();
    expect(fixture.nativeElement.querySelector('[role="alert"]').textContent).toContain('Unable to load payments');
    expect(fixture.nativeElement.textContent).toContain('Payment records are unavailable');
    expect(fixture.nativeElement.textContent).not.toContain('No payments match');
  });
  it('opens a dialog with icon actions and returns to history on cancel', fakeAsync(() => {
    completePage();
    openDialog();
    const dialog: HTMLElement = document.querySelector('.bancro-payment-dialog');
    expect(dialog.textContent).toContain('New payment request');
    expect(Array.from(dialog.querySelectorAll('button')).every((button) => !!button.querySelector('svg'))).toBe(true);
    component.closeRequest();
    fixture.detectChanges();
    tick(500);
    fixture.detectChanges();
    expect(document.querySelector('.bancro-payment-dialog')).toBeNull();
    expect(fixture.nativeElement.textContent).toContain('Payment history');
  }));
  it('prevents duplicate creation and keeps payload and idempotency header separate', fakeAsync(() => {
    completePage();
    openDialog();
    validRequest();
    component.create();
    component.create();
    expect(service.create).toHaveBeenCalledTimes(1);
    const [payload, key] = service.create.calls.mostRecent().args;
    expect(key).toBe('test-key');
    expect(payload.amount).toBe(12.5);
    expect(payload.idempotencyKey).toBeUndefined();
    expect(payload.simulationOutcome).toBeUndefined();
    expect(component.requestDialog.disableClose).toBe(true);
    component.closeRequest();
    fixture.detectChanges();
    tick(500);
    fixture.detectChanges();
    expect(document.querySelector('.bancro-payment-dialog')).toBeTruthy();
    creation.next({ transactionReference: 'PAY-TEST' });
    fixture.detectChanges();
    tick(500);
    fixture.detectChanges();
    expect(component.saving).toBe(false);
    expect(document.querySelector('.bancro-payment-dialog')).toBeNull();
    expect(component.message).toContain('PAY-TEST');
  }));
  it('retains entered values after failure and allows retry', fakeAsync(() => {
    completePage();
    openDialog();
    validRequest();
    component.create();
    creation.error({ status: 400, error: { defaultUserMessage: 'Rejected test request' } });
    fixture.detectChanges();
    expect(component.form.value.destinationAccount).toBe('1234567890');
    expect(component.requestDialog.disableClose).toBe(false);
    expect(document.querySelector('.bancro-payment-dialog [role="alert"]').textContent).toContain(
      'Rejected test request',
    );
    creation = new Subject();
    service.create.and.returnValue(creation);
    component.create();
    expect(service.create).toHaveBeenCalledTimes(2);
  }));
  it('requires name enquiry for NIP and invalidates a pending enquiry when its account changes', () => {
    validRequest();
    component.form.patchValue({ rail: 'NIP', destinationBankCode: '999999' });
    component.create();
    expect(service.create).not.toHaveBeenCalled();
    expect(component.error).toContain('name enquiry');
    component.nameEnquiry();
    expect(enquiry.observers.length).toBe(1);
    component.form.patchValue({ destinationAccount: '9999999999' });
    expect(enquiry.observers.length).toBe(0);
    expect(component.enquiring).toBe(false);
    enquiry.next({ accountName: 'Old account', enquiryReference: 'old' });
    expect(component.nameEnquiryResult).toBeNull();
    expect(component.form.value.nameEnquiryReference).toBe('');
  });
  it('cancels requests when leaving the page', () => {
    fixture.destroy();
    expect(page.observers.length).toBe(0);
  });
  it('clears a successful request and its old retry key before a second instruction', () => {
    validRequest();
    component.create();
    creation.next({ id: 'created-1', transactionReference: 'PAY-1' });
    expect(component.form.value.destinationAccount).toBe('');
    expect(component.form.value.amount).toBeNull();
    expect(component.form.value.idempotencyKey).toBe('');
    expect(component.form.value.currencyCode).toBe('NGN');
    expect(component.form.invalid).toBe(true);
  });
  it('blocks duplicate row actions and permits retry after failure', () => {
    const action = new Subject();
    service.simulate = jasmine.createSpy('simulate').and.returnValue(action);
    const record = { id: 'test-1', transactionReference: 'PAY-1' };
    component.simulate(record, 'SUCCESS');
    component.simulate(record, 'SUCCESS');
    expect(service.simulate).toHaveBeenCalledTimes(1);
    expect(component.actionBusy.has('test-1')).toBe(true);
    action.error({ status: 400, error: { message: 'Provider rejected request' } });
    expect(component.error).toContain('Provider rejected request');
    expect(component.actionBusy.has('test-1')).toBe(false);
    service.simulate.and.returnValue(of({ status: 'SUCCESS' }));
    component.simulate(record, 'SUCCESS');
    expect(service.simulate).toHaveBeenCalledTimes(2);
    expect(component.message).toContain('PAY-1');
  });
  it('keeps a chosen simulator outcome tied to its created instruction', () => {
    service.submit = jasmine.createSpy('submit').and.returnValue(of({ status: 'UNKNOWN' }));
    validRequest();
    component.form.patchValue({ rail: 'NPS', destinationBankCode: 'SIM', simulationOutcome: 'UNKNOWN' });
    component.create();
    creation.next({ id: 'nps-1', transactionReference: 'PAY-NPS' });
    component.submit({ id: 'nps-1', rail: 'NPS', transactionReference: 'PAY-NPS' });
    expect(service.submit).toHaveBeenCalledWith('nps-1', 'UNKNOWN');
  });
  it('opens cancellation as a required-reason dialog and retains the reason after failure', fakeAsync(() => {
    service.requestCancellation = jasmine.createSpy('requestCancellation').and.returnValue(creation);
    page.next({
      totalFilteredRecords: 1,
      pageItems: [{ id: 'nps-1', rail: 'NPS', status: 'SUCCESS', transactionReference: 'PAY-NPS' }],
    });
    fixture.detectChanges();
    fixture.nativeElement.querySelector('button[aria-label="Actions for PAY-NPS"]').click();
    fixture.detectChanges();
    tick();
    fixture.detectChanges();
    const button = Array.from(document.querySelectorAll('button')).find(
      (b: HTMLButtonElement) => b.textContent.trim() === 'Request cancellation',
    ) as HTMLButtonElement;
    button.click();
    fixture.detectChanges();
    tick(500);
    fixture.detectChanges();
    expect(document.querySelector('[role="dialog"]').textContent).toContain('Request payment cancellation');
    component.cancellationReason = '  ';
    component.saveCancellation();
    expect(service.requestCancellation).not.toHaveBeenCalled();
    component.cancellationReason = 'Local test reason';
    component.saveCancellation();
    component.saveCancellation();
    expect(service.requestCancellation).toHaveBeenCalledTimes(1);
    expect(component.cancellationDialog.disableClose).toBe(true);
    creation.error({ status: 400, error: { message: 'Rejected cancellation' } });
    fixture.detectChanges();
    expect(component.cancellationReason).toBe('Local test reason');
    expect(component.cancellationDialog.disableClose).toBe(false);
    expect(document.querySelector('[role="dialog"] [role="alert"]').textContent).toContain('Rejected cancellation');
  }));
  function openApprovalDialog() {
    page.next({
      totalFilteredRecords: 1,
      pageItems: [
        {
          id: 'pending-1',
          transactionReference: 'PENDING-1',
          status: 'PENDING_APPROVAL',
          approvalStatus: 'PENDING',
          amount: 12.5,
          currencyCode: 'NGN',
          rail: 'NIP',
          channel: 'API',
          createdBy: 1,
          destinationName: 'Test beneficiary',
          destinationAccount: '0000000000',
        },
      ],
    });
    fixture.detectChanges();
    fixture.nativeElement.querySelector('button[aria-label="Review approval for PENDING-1"]').click();
    fixture.detectChanges();
    tick();
  }

  it('pages action approvals on the backend and cancels stale filter requests', () => {
    const first = new Subject<any>();
    const second = new Subject<any>();
    service.actionPage.and.returnValues(first, second);
    component.changeActionPage({ pageIndex: 2, pageSize: 25, length: 70 });
    expect(service.actionPage).toHaveBeenCalledWith('OPEN', 50, 25);
    component.actionStatusFilter = 'REJECTED';
    component.loadActions(true);
    expect(first.observers.length).toBe(0);
    expect(service.actionPage).toHaveBeenCalledWith('REJECTED', 0, 25);
    first.next({ pageItems: [{ id: 'stale' }], totalFilteredRecords: 70 });
    second.next({ pageItems: [], totalFilteredRecords: 0 });
    expect(component.actionRequests).toEqual([]);
    expect(component.actionTotal).toBe(0);
    expect(component.actionsLoading).toBe(false);
  });

  it('reviews an action separately from the original payment approval', fakeAsync(() => {
    userId = 2;
    component.actionRequests = [
      {
        id: 'action-1',
        status: 'PENDING',
        requested_by: 1,
        payment: { transactionReference: 'PAY-1', amount: '12.50', currencyCode: 'NGN' },
      },
    ];
    fixture.detectChanges();
    fixture.nativeElement.querySelector('button[aria-label="Review action for PAY-1"]').click();
    tick();
    approval.next({
      id: 'action-1',
      requested_by: 1,
      status: 'PENDING',
      action_type: 'REVERSE',
      reason: 'Duplicate payment',
    });
    fixture.detectChanges();
    expect(service.paymentAction).toHaveBeenCalledWith('action-1');
    expect(document.querySelector('.bancro-payment-dialog').textContent).toContain('Approve action');
    component.approvalNote = 'Verified reversal';
    component.decideApproval('APPROVE');
    component.decideApproval('APPROVE');
    expect(service.decideAction).toHaveBeenCalledTimes(1);
    expect(service.decideAction).toHaveBeenCalledWith('action-1', 'APPROVE', 'Verified reversal');
    expect(service.decide).not.toHaveBeenCalled();
    creation.next({ status: 'APPROVED' });
    tick(500);
    expect(service.executeAction).not.toHaveBeenCalled();
  }));

  it('allows only the maker to execute an approved action and blocks duplicate clicks', () => {
    const action = { id: 'action-1', status: 'PENDING', requested_by: 1, payment: { transactionReference: 'PAY-1' } };
    component.executeAction(action);
    expect(service.executeAction).not.toHaveBeenCalled();
    action.status = 'APPROVED';
    userId = 2;
    component.executeAction(action);
    expect(service.executeAction).not.toHaveBeenCalled();
    userId = 1;
    permissions = ['READ_BANCRO_PAYMENT'];
    component.executeAction(action);
    expect(service.executeAction).not.toHaveBeenCalled();
    permissions = ['READ_BANCRO_PAYMENT', 'UPDATE_BANCRO_PAYMENT'];
    component.executeAction(action);
    component.executeAction(action);
    expect(service.executeAction).toHaveBeenCalledTimes(1);
    expect(service.executeAction).toHaveBeenCalledWith('action-1');
    creation.error({ status: 400, error: { message: 'Provider unavailable' } });
    expect(component.actionBusy.has('action-1')).toBe(false);
    expect(component.error).toContain('Provider unavailable');
  });
  it('distinguishes a submitted cancellation from provider-confirmed cancellation', () => {
    component.executeAction({
      id: 'cancel-1',
      status: 'APPROVED',
      requested_by: 1,
      payment: { transactionReference: 'PAY-1' },
    });
    creation.next({ status: 'EXECUTED', payment_status: 'UNKNOWN' });
    expect(component.message).toContain('Final confirmation is pending');
    expect(component.message).not.toContain('Approved action completed');
  });

  it('requires a reversal reason and stages approval without executing the payment', fakeAsync(() => {
    page.next({
      totalFilteredRecords: 1,
      pageItems: [{ id: 'sim-1', rail: 'SIMULATOR', status: 'SUCCESS', transactionReference: 'SIM-1' }],
    });
    fixture.detectChanges();
    fixture.nativeElement.querySelector('button[aria-label="Actions for SIM-1"]').click();
    fixture.detectChanges();
    tick();
    fixture.detectChanges();
    const button = Array.from(document.querySelectorAll('button')).find(
      (b) => b.textContent.trim() === 'Request reversal',
    ) as HTMLButtonElement;
    button.click();
    fixture.detectChanges();
    tick(500);
    component.cancellationReason = ' ';
    component.saveCancellation();
    expect(service.requestAction).not.toHaveBeenCalled();
    component.cancellationReason = 'Duplicate simulator request';
    component.saveCancellation();
    component.saveCancellation();
    expect(service.requestAction).toHaveBeenCalledTimes(1);
    expect(service.requestAction).toHaveBeenCalledWith('sim-1', 'REVERSE', 'Duplicate simulator request');
    creation.next({ id: 'action-1', status: 'PENDING' });
    tick(500);
    expect(component.message).toContain('sent for independent approval');
    expect(service.executeAction).not.toHaveBeenCalled();
  }));

  it('shows the maker an approval record without allowing self-approval or submission', fakeAsync(() => {
    openApprovalDialog();
    approval.next({ id: 'a', requested_by: 1, maker_username: 'maker', status: 'PENDING' });
    fixture.detectChanges();
    expect(document.querySelector('.bancro-payment-dialog').textContent).toContain('You created this request');
    expect(component.canDecide()).toBe(false);
    component.decideApproval('APPROVE');
    expect(service.decide).not.toHaveBeenCalled();
  }));

  it('requires checker permission even when the user is different from the maker', fakeAsync(() => {
    userId = 2;
    permissions = ['READ_BANCRO_PAYMENT', 'UPDATE_BANCRO_PAYMENT'];
    openApprovalDialog();
    approval.next({ id: 'a', requested_by: 1, status: 'PENDING' });
    fixture.detectChanges();
    expect(component.canDecide()).toBe(false);
    component.decideApproval('APPROVE');
    expect(service.decide).not.toHaveBeenCalled();
  }));

  it('requires a rejection reason, prevents duplicate decisions and retains notes after failure', fakeAsync(() => {
    userId = 2;
    openApprovalDialog();
    approval.next({ id: 'a', requested_by: 1, status: 'PENDING' });
    fixture.detectChanges();
    component.decideApproval('REJECT');
    expect(service.decide).not.toHaveBeenCalled();
    component.approvalNote = 'Wrong beneficiary';
    component.decideApproval('REJECT');
    component.decideApproval('REJECT');
    expect(service.decide).toHaveBeenCalledTimes(1);
    expect(service.decide).toHaveBeenCalledWith('pending-1', 'REJECT', 'Wrong beneficiary');
    component.closeApproval();
    expect(component.approvalDialog).toBeTruthy();
    creation.error({ status: 400, error: { message: 'Try again' } });
    fixture.detectChanges();
    expect(component.approvalNote).toBe('Wrong beneficiary');
    expect(component.approvalSaving).toBe(false);
    expect(component.approvalError).toContain('Try again');
  }));

  it('records independent approval and refreshes the server list after the decision', fakeAsync(() => {
    userId = 2;
    openApprovalDialog();
    approval.next({ id: 'a', requested_by: 1, status: 'PENDING' });
    fixture.detectChanges();
    component.decideApproval('APPROVE');
    expect(service.decide).toHaveBeenCalledWith('pending-1', 'APPROVE', '');
    creation.next({
      id: 'pending-1',
      transactionReference: 'PENDING-1',
      approvalStatus: 'APPROVED',
      status: 'CREATED',
    });
    tick();
    fixture.detectChanges();
    tick(500);
    fixture.detectChanges();
    expect(component.message).toContain('approved and ready for submission');
    expect(component.approvalDialog).toBeNull();
    expect(service.listPage.calls.count()).toBe(2);
  }));
});
