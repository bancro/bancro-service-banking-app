import { OverlayModule } from '@angular/cdk/overlay';
import { AccountSelectComponent, AccountOptionComponent } from 'app/shared/account-select/account-select.component';
import { CommonModule } from '@angular/common';
import { ComponentFixture, fakeAsync, TestBed, tick } from '@angular/core/testing';
import { ReactiveFormsModule } from '@angular/forms';
import { MatDialogModule, MatDialogRef, MAT_DIALOG_DATA } from '@angular/material/dialog';
import { NoopAnimationsModule } from '@angular/platform-browser/animations';
import { Subject } from 'rxjs';
import { SettingsService } from 'app/settings/settings.service';
import { IconsModule } from 'app/shared/icons.module';
import { FixedDepositsService } from '../../../fixed-deposits.service';
import { BancroCommandDialogComponent } from './bancro-command-dialog.component';

describe('Fixed-deposit command popup', () => {
  let fixture: ComponentFixture<BancroCommandDialogComponent>;
  let c: BancroCommandDialogComponent;
  let response: Subject<any>;
  let service: any;
  let ref: any;
  let data: any;
  let settings: any;
  beforeEach(async () => {
    response = new Subject();
    service = {
      executeBancroCommand: jasmine.createSpy().and.returnValue(response),
      deleteFixedDepositsAccount: jasmine.createSpy().and.returnValue(response),
    };
    ref = { close: jasmine.createSpy(), disableClose: false };
    settings = { businessDate: new Date(2026, 11, 3) };
    data = {
      command: 'topupPrincipal',
      title: 'Top Up Principal',
      accountId: 67,
      activatedOnDate: [2026, 12, 2],
      bancroDetails: {
        maturityDate: '2027-01-01',
        customerFundingAccounts: [
          { id: 63, accountNo: 'SYNTHETIC-63', productName: 'Savings', accountBalance: 1000, currencyCode: 'NGN' },
        ],
      },
    };
    await TestBed.configureTestingModule({
      declarations: [BancroCommandDialogComponent, AccountSelectComponent, AccountOptionComponent],
      imports: [OverlayModule, CommonModule, ReactiveFormsModule, MatDialogModule, NoopAnimationsModule, IconsModule],
      providers: [
        { provide: FixedDepositsService, useValue: service },
        { provide: SettingsService, useValue: settings },
        { provide: MatDialogRef, useValue: ref },
        { provide: MAT_DIALOG_DATA, useValue: data },
      ],
    }).compileComponents();
  });
  function mount(command: string = 'topupPrincipal') {
    data.command = command;
    fixture = TestBed.createComponent(BancroCommandDialogComponent);
    c = fixture.componentInstance;
    fixture.detectChanges();
  }
  function valid() {
    c.form.patchValue({ amount: 100, fundingSavingsAccountId: 63 });
  }
  it('prefills the selected event and requires a reason before cancelling', () => {
    data.eventId = 12;
    mount('reverseBancroEvent');
    expect(c.form.value.eventId).toBe(12);
    expect(fixture.nativeElement.querySelector('#fd-event').readOnly).toBe(true);
    c.submit();
    expect(service.executeBancroCommand).not.toHaveBeenCalled();
    c.form.patchValue({ reason: 'Cancel synthetic unposted event' });
    c.submit();
    expect(service.executeBancroCommand.calls.mostRecent().args[2]).toEqual(
      jasmine.objectContaining({ eventId: 12, reason: 'Cancel synthetic unposted event' }),
    );
    response.next({ eventId: 12, accountingStatus: 'REVERSED' });
    expect(ref.close).toHaveBeenCalledWith(jasmine.objectContaining({ completed: true }));
  });
  it('does not accept success for another event', () => {
    data.eventId = 12;
    mount('retryAccounting');
    c.submit();
    response.next({ eventId: 13, accountingStatus: 'POSTED' });
    expect(ref.close).not.toHaveBeenCalled();
    expect(c.locked).toBe(true);
  });
  afterEach(() => {
    if (fixture) {
      fixture.destroy();
    }
  });
  it('renders native fields, outline button icons and the tenant business date', () => {
    mount();
    expect(fixture.nativeElement.querySelector('mat-form-field')).toBeNull();
    expect(fixture.nativeElement.querySelector('input[type=date]').value).toBe('2026-12-03');
    expect(fixture.nativeElement.querySelectorAll('footer button mifosx-bancro-icon svg').length).toBe(2);
    expect(fixture.nativeElement.textContent).toContain('SYNTHETIC-63');
  });
  it('rejects future and pre-activation dates without sending', () => {
    mount();
    valid();
    for (const date of ['2026-12-04', '2026-12-01', '2026-02-30']) {
      c.form.patchValue({ transactionDate: date });
      c.submit();
    }
    expect(service.executeBancroCommand).not.toHaveBeenCalled();
  });
  it('caps the date at maturity when earlier than the business date', () => {
    data.bancroDetails.maturityDate = '2026-12-02';
    mount();
    expect(c.maximumDate).toBe('2026-12-02');
  });
  it('blocks submission when the business date is missing', () => {
    settings.businessDate = null;
    mount();
    valid();
    c.submit();
    expect(service.executeBancroCommand).not.toHaveBeenCalled();
  });
  it('blocks injected funding account IDs', () => {
    mount();
    valid();
    c.form.patchValue({ fundingSavingsAccountId: 99 });
    c.submit();
    expect(service.executeBancroCommand).not.toHaveBeenCalled();
  });
  it('keeps entered values and inline error after server validation fails', () => {
    mount();
    valid();
    c.submit();
    response.next({ succeeded: false, status: 'VALIDATION_FAILED', message: 'Deposit exceeds product maximum.' });
    fixture.detectChanges();
    expect(ref.close).not.toHaveBeenCalled();
    expect(c.form.value.amount).toBe(100);
    expect(c.locked).toBe(false);
    expect(fixture.nativeElement.querySelector('[role=alert]').textContent).toContain(
      'Deposit exceeds product maximum.',
    );
    c.form.patchValue({ amount: 50 });
    c.submit();
    expect(service.executeBancroCommand.calls.count()).toBe(2);
    expect(service.executeBancroCommand.calls.argsFor(0)[2].requestId).toBe(
      service.executeBancroCommand.calls.argsFor(1)[2].requestId,
    );
  });
  it('retains values after an HTTP 400 and allows correction', () => {
    mount();
    valid();
    c.submit();
    response.error({ status: 400, error: { errors: [{ defaultUserMessage: 'Insufficient available balance.' }] } });
    expect(ref.close).not.toHaveBeenCalled();
    expect(c.form.value.amount).toBe(100);
    expect(c.error).toContain('insufficient available balance');
    expect(c.locked).toBe(false);
  });
  it('prevents double posting and closing while pending', () => {
    mount();
    valid();
    c.submit();
    c.submit();
    c.cancel();
    expect(service.executeBancroCommand.calls.count()).toBe(1);
    expect(ref.close).not.toHaveBeenCalled();
    expect(ref.disableClose).toBe(true);
    response.next({ resourceId: 67, succeeded: true, status: 'POSTED' });
    expect(ref.close).toHaveBeenCalledWith(jasmine.objectContaining({ completed: true, refresh: true }));
  });
  it('sends an ISO date without defaulting to an arbitrary payment type', () => {
    mount();
    valid();
    c.submit();
    const payload = service.executeBancroCommand.calls.mostRecent().args[2];
    expect(payload.transactionDate).toBe('2026-12-03');
    expect(payload.dateFormat).toBe('yyyy-MM-dd');
    expect(payload.paymentTypeId).toBeUndefined();
    expect(payload.requestId).toBeTruthy();
  });
  it('locks a recorded failed posting and asks for history review', () => {
    mount();
    valid();
    c.submit();
    response.next({ succeeded: false, status: 'POSTING_FAILED', eventId: 10, message: 'Recorded but posting failed.' });
    c.submit();
    expect(service.executeBancroCommand.calls.count()).toBe(1);
    expect(ref.close).not.toHaveBeenCalled();
    expect(c.locked).toBe(true);
    c.cancel();
    expect(ref.close).toHaveBeenCalledWith({ refresh: true });
  });
  it('locks an uncertain network error', () => {
    mount();
    valid();
    c.submit();
    response.error({ status: 0 });
    c.submit();
    expect(c.locked).toBe(true);
    expect(service.executeBancroCommand.calls.count()).toBe(1);
  });
  it('locks a timed out request without automatically retrying', fakeAsync(() => {
    mount();
    valid();
    c.submit();
    tick(30001);
    expect(c.locked).toBe(true);
    expect(c.submitting).toBe(false);
    expect(service.executeBancroCommand.calls.count()).toBe(1);
  }));
  it('does not claim success for an unknown or mismatched response', () => {
    mount();
    valid();
    c.submit();
    response.next({ resourceId: 99, succeeded: true, status: 'POSTED' });
    expect(ref.close).not.toHaveBeenCalled();
    expect(c.locked).toBe(true);
  });
  it('checks each accounting batch result', () => {
    mount('retryAccounting');
    c.submit();
    response.next({
      accountId: 67,
      processed: 2,
      results: [{ accountingStatus: 'POSTED' }, { accountingStatus: 'FAILED' }],
    });
    expect(ref.close).not.toHaveBeenCalled();
    expect(c.locked).toBe(true);
    expect(c.error).toContain('Retry accounting');
  });
  it('reports an empty accounting batch without claiming a posting', () => {
    mount('postAccounting');
    c.submit();
    response.next({ accountId: 67, processed: 0, results: [] });
    expect(ref.close).toHaveBeenCalledWith(
      jasmine.objectContaining({ message: 'No eligible events were found to post.' }),
    );
  });
  it('accepts a confirmed single accounting retry', () => {
    mount('retryAccounting');
    c.form.patchValue({ eventId: 12 });
    c.submit();
    response.next({ eventId: 12, accountingStatus: 'POSTED' });
    expect(ref.close).toHaveBeenCalledWith(jasmine.objectContaining({ completed: true }));
  });
  it('requires a whole event ID for reversal', () => {
    mount('reverseBancroEvent');
    for (const eventId of [null, 0, -1, 1.5]) {
      c.form.patchValue({ eventId });
      c.submit();
    }
    expect(service.executeBancroCommand).not.toHaveBeenCalled();
  });
  it('keeps upfront interest optional but rejects a negative amount', () => {
    mount('payUpfrontInterest');
    c.form.patchValue({ payoutSavingsAccountId: 63, amount: -1 });
    c.submit();
    expect(service.executeBancroCommand).not.toHaveBeenCalled();
    c.form.patchValue({ amount: null });
    c.submit();
    expect(service.executeBancroCommand.calls.mostRecent().args[2].amount).toBeUndefined();
  });
  it('validates rate and reason before posting', () => {
    mount('changeInterestRate');
    c.form.patchValue({ newAnnualInterestRate: 0, reason: 'Review' });
    c.submit();
    c.form.patchValue({ newAnnualInterestRate: 12, reason: '  ' });
    c.submit();
    expect(service.executeBancroCommand).not.toHaveBeenCalled();
    c.form.patchValue({ reason: 'Agreed rate', payoutSavingsAccountId: 63 });
    c.submit();
    expect(service.executeBancroCommand.calls.mostRecent().args[2].effectiveDate).toBe('2026-12-03');
  });
  it('reviews interest recovery before submission and invalidates the review after edits', () => {
    mount('liquidatePrincipal');
    c.form.patchValue({ payoutSavingsAccountId: 63, amount: 100 });
    c.submit();
    expect(service.executeBancroCommand.calls.mostRecent().args[2].preview).toBe(true);
    response.next({
      resourceId: 67,
      status: 'PREVIEW',
      succeeded: true,
      interestAdjustment: -3.05,
      taxAdjustment: -0.31,
      netSettlement: 97.26,
      remainingPrincipal: 900,
      interestEntitlement: 8,
    });
    expect(ref.close).not.toHaveBeenCalled();
    c.submit();
    expect(service.executeBancroCommand.calls.mostRecent().args[2]).toEqual(
      jasmine.objectContaining({
        acceptedInterestAdjustment: -3.05,
        acceptedTaxAdjustment: -0.31,
      }),
    );
    response.next({ status: 'VALIDATION_FAILED', succeeded: false, message: 'Review changed account values.' });
    c.form.patchValue({ amount: 90 });
    expect(c.settlementPreview).toBeNull();
    c.submit();
    expect(service.executeBancroCommand.calls.mostRecent().args[2].preview).toBe(true);
  });
  it('uses available funds rather than the ledger balance for the form check', () => {
    data.bancroDetails.customerFundingAccounts[0].availableBalance = 50;
    mount();
    valid();
    c.submit();
    expect(service.executeBancroCommand).not.toHaveBeenCalled();
    expect(c.error).toContain('available balance');
    c.form.patchValue({ amount: 50 });
    c.submit();
    expect(service.executeBancroCommand.calls.count()).toBe(1);
  });
  it('checks resulting principal rather than requiring the increment to equal the opening minimum', () => {
    Object.assign(data.bancroDetails, {
      currentPrincipalBalance: 1000,
      minDepositAmount: 1000,
      maxDepositAmount: 1200,
    });
    mount();
    valid();
    c.form.patchValue({ amount: 201 });
    c.submit();
    expect(service.executeBancroCommand).not.toHaveBeenCalled();
    c.form.patchValue({ amount: 100 });
    c.submit();
    expect(service.executeBancroCommand.calls.count()).toBe(1);
  });
  it('deletes only through the application endpoint and waits for confirmation', () => {
    mount('deleteApplication');
    c.submit();
    c.submit();
    expect(service.deleteFixedDepositsAccount).toHaveBeenCalledWith('67');
    expect(service.deleteFixedDepositsAccount.calls.count()).toBe(1);
    expect(service.executeBancroCommand).not.toHaveBeenCalled();
    expect(ref.close).not.toHaveBeenCalled();
    response.next({ resourceId: 67 });
    expect(ref.close).toHaveBeenCalledWith(jasmine.objectContaining({ completed: true }));
  });
  it('keeps a rejected deletion open with the server reason', () => {
    mount('deleteApplication');
    c.submit();
    response.error({
      status: 400,
      error: { errors: [{ defaultUserMessage: 'Only submitted applications can be deleted.' }] },
    });
    expect(ref.close).not.toHaveBeenCalled();
    expect(c.error).toContain('Only submitted');
  });
  it('cancels deletion without sending a request', () => {
    mount('deleteApplication');
    c.cancel();
    expect(service.deleteFixedDepositsAccount).not.toHaveBeenCalled();
  });
  it('cancel before submission makes no request', () => {
    mount();
    c.cancel();
    expect(service.executeBancroCommand).not.toHaveBeenCalled();
    expect(ref.close).toHaveBeenCalledWith({ refresh: false });
  });
  it('ignores late responses after destruction', () => {
    mount();
    valid();
    c.submit();
    fixture.destroy();
    response.next({ resourceId: 67, succeeded: true, status: 'POSTED' });
    expect(ref.close).not.toHaveBeenCalled();
  });
  it('reviews a maturity change before sending the exact accepted calculation', () => {
    mount('changeTerm');
    expect(fixture.nativeElement.querySelector('#fd-command-date').readOnly).toBe(true);
    c.form.patchValue({
      newMaturityDate: '2026-12-20',
      reason: 'Shorten synthetic deposit',
      payoutSavingsAccountId: 63,
    });
    c.submit();
    expect(service.executeBancroCommand.calls.mostRecent().args[2]).toEqual(
      jasmine.objectContaining({
        preview: true,
        newMaturityDate: '2026-12-20',
        effectiveDate: '2026-12-03',
      }),
    );
    response.next({
      resourceId: 67,
      status: 'PREVIEW',
      succeeded: true,
      reviewToken: 'a'.repeat(64),
      newMaturityDate: '2026-12-20',
      previousMaturityDate: '2027-01-01',
      annualInterestRate: 8,
      chartRate: 10,
      penaltyRate: 2,
      interestEntitlement: 80,
      interestAdjustment: -20,
      taxAdjustment: -2,
      netSettlement: -18,
      remainingPrincipal: 1000,
    });
    fixture.detectChanges();
    expect(fixture.nativeElement.textContent).toContain('Product penalty');
    expect(fixture.nativeElement.textContent).toContain('Net customer account debit');
    expect(ref.close).not.toHaveBeenCalled();
    c.submit();
    expect(service.executeBancroCommand.calls.mostRecent().args[2]).toEqual(
      jasmine.objectContaining({
        acceptedTermReviewToken: 'a'.repeat(64),
        acceptedInterestAdjustment: -20,
        acceptedTaxAdjustment: -2,
      }),
    );
    expect(service.executeBancroCommand.calls.mostRecent().args[2].preview).toBeUndefined();
  });
  it('rejects unchanged, past and invalid maturity dates and resets review after edits', () => {
    mount('changeTerm');
    c.form.patchValue({ reason: 'Test term', payoutSavingsAccountId: 63 });
    for (const maturity of ['2027-01-01', '2026-12-03', '2026-02-30']) {
      c.form.patchValue({ newMaturityDate: maturity });
      c.submit();
    }
    expect(service.executeBancroCommand).not.toHaveBeenCalled();
    c.settlementPreview = { reviewToken: 'a'.repeat(64) };
    c.form.patchValue({ newMaturityDate: '2026-12-25' });
    expect(c.settlementPreview).toBeNull();
  });
});
