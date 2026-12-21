import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ActivatedRoute, Router } from '@angular/router';
import { MatDialog } from '@angular/material/dialog';
import { MatSnackBar } from '@angular/material/snack-bar';
import { of, Subject } from 'rxjs';
import { SettingsService } from 'app/settings/settings.service';
import { DirectivesModule } from 'app/directives/directives.module';
import { AuthenticationService } from 'app/core/authentication/authentication.service';
import { FixedDepositsService } from '../fixed-deposits.service';
import { FixedDepositAccountViewComponent } from './fixed-deposit-account-view.component';
import { FixedDepositsButtonsConfiguration } from './fixed-deposits-buttons.config';
import { OverlayContainer } from '@angular/cdk/overlay';

describe('Fixed-deposit account overview', () => {
  let fixture: ComponentFixture<FixedDepositAccountViewComponent>;
  let model: any;
  let service: any;
  let dialog: any;
  let closed: Subject<any>;
  let route: any;
  let permissions: string[];
  beforeEach(async () => {
    permissions = ['ALL_FUNCTIONS'];
    model = {
      id: 67,
      clientId: 1116,
      clientName: 'Synthetic review customer',
      accountNo: 'FD-67',
      depositProductName: 'Fixed deposit review',
      depositAmount: 1000,
      status: { value: 'Active', active: true },
      currency: { code: 'NGN' },
      timeline: { activatedOnDate: [2026, 12, 2] },
      summary: { accountBalance: 1100, totalWithdrawals: 0 },
      depositPeriod: 30,
      depositPeriodFrequency: { value: 'Days' },
      interestCompoundingPeriodType: { value: 'Monthly' },
      interestPostingPeriodType: { value: 'Monthly' },
      interestCalculationType: { value: 'Daily balance' },
      interestCalculationDaysInYearType: { value: '365 days' },
    };
    service = {
      getBancroDetails: jasmine
        .createSpy()
        .and.returnValue(of({ currentPrincipalBalance: 1100, principalBalance: 1100, originalDepositAmount: 1000 })),
      executeBancroCommand: jasmine.createSpy(),
      deleteFixedDepositsAccount: jasmine.createSpy(),
    };
    closed = new Subject();
    dialog = { open: jasmine.createSpy().and.returnValue({ afterClosed: () => closed }) };
    route = { data: of({ fixedDepositsAccountData: model, savingsDatatables: [] }) };
    await TestBed.configureTestingModule({
      declarations: [FixedDepositAccountViewComponent],
      imports: [DirectivesModule],
      providers: [
        { provide: ActivatedRoute, useValue: route },
        { provide: FixedDepositsService, useValue: service },
        { provide: MatDialog, useValue: dialog },
        { provide: AuthenticationService, useValue: { getCredentials: () => ({ permissions }) } },
        { provide: SettingsService, useValue: { language: { code: 'en' }, decimals: 2, dateFormat: 'dd MMMM yyyy' } },
        { provide: MatSnackBar, useValue: { open: jasmine.createSpy() } },
      ],
    }).compileComponents();
  });
  it('uses the schedule effective-from date instead of a legacy event date', () => {
    render();
    expect(
      fixture.componentInstance.resolveRateEffectiveDateText({
        effectiveFromDate: '2026-12-15',
        effectiveDate: '2026-12-13',
      }),
    ).toBe('2026-12-15');
  });
  it('does not substitute record creation time for an unknown effective date', () => {
    render();
    expect(fixture.componentInstance.resolveRateEffectiveDateText({ createdDate: '2026-12-13' })).toBeNull();
  });
  function render() {
    fixture = TestBed.createComponent(FixedDepositAccountViewComponent);
    fixture.detectChanges();
  }
  it('separates gross projected interest from the remaining maturity payment after upfront payout', () => {
    service.getBancroDetails.and.returnValue(
      of({
        interestAmountAtMaturity: 69616.44,
        remainingAvailableInterest: 0,
        availableInterestAmount: 0,
        netMaturityAmount: 1050000,
      }),
    );
    render();
    expect(fixture.componentInstance.displayInterestAmountAtMaturity).toBe(0);
    expect(fixture.componentInstance.displayTotalProjectedInterest).toBe(69616.44);
    expect(fixture.componentInstance.displayNetMaturityAmount).toBe(1050000);
    expect(fixture.nativeElement.textContent).toContain('Remaining Interest at Maturity');
  });
  it('does not describe a non-financial rate change as a pending savings payment', () => {
    render();
    const c = fixture.componentInstance;
    expect(
      c.savingsEventStatus({
        accountingStatus: 'NOT_REQUIRED',
        nativeSyncStatus: 'PENDING',
        hasNativeMovements: false,
      }),
    ).toBe('No savings movement required');
    expect(
      c.savingsEventStatus({ accountingStatus: 'PENDING', nativeSyncStatus: 'FAILED', hasNativeMovements: true }),
    ).toBe('FAILED');
    expect(
      c.savingsEventStatus({ accountingStatus: 'NOT_REQUIRED', nativeSyncStatus: 'PENDING', hasNativeMovements: 1 }),
    ).toBe('PENDING');
  });
  it('keeps menu buttons focused across updates and opens the selected settlement dialog', async () => {
    service.getBancroDetails.and.returnValue(
      of({
        capabilities: { allowPrincipalLiquidation: true },
        commandAvailability: { liquidatePrincipal: { available: true } },
      }),
    );
    render();
    fixture.nativeElement.querySelector('.fd-primary').click();
    fixture.detectChanges();
    await fixture.whenStable();
    const overlay = TestBed.inject(OverlayContainer).getContainerElement();
    const findAction = () =>
      Array.from(overlay.querySelectorAll<HTMLButtonElement>('button')).find(
        (button) => button.textContent.trim() === 'Liquidate Principal',
      );
    const action = findAction();
    expect(action).toBeTruthy();
    action.focus();
    fixture.detectChanges();
    fixture.detectChanges();
    expect(findAction()).toBe(action);
    expect(document.activeElement).toBe(action);
    action.click();
    expect(dialog.open.calls.mostRecent().args[1].data.command).toBe('liquidatePrincipal');
  });
  it('allows server-approved combined settlement after upfront interest without stale warning text', () => {
    const config = new FixedDepositsButtonsConfiguration('Active');
    config.applyBancroCapabilities({
      upfrontInterestAlreadyTriggered: true,
      commandAvailability: { liquidatePrincipalAndInterest: { available: true, reason: null } },
    });
    const action = config.options.find((option) => option.name === 'Liquidate Principal + Interest');
    expect(action.disabled).toBe(false);
    expect(action.message).toBeUndefined();
  });
  it('groups duplicate disabled reasons once and keeps available actions first', () => {
    render();
    const c = fixture.componentInstance;
    c.buttonConfig.optionArray = [
      { name: 'Top Up Principal', disabled: true, message: 'Requires an active deposit.' },
      { name: 'Download Deal Certificate' },
      { name: 'Liquidate Interest', disabled: true, message: 'Requires an active deposit.' },
      { name: 'Pay Upfront Interest', disabled: true, message: 'Interest already settled.' },
    ];
    expect(c.actionGroups.map((group) => group.message)).toEqual([
      '',
      'Requires an active deposit.',
      'Interest already settled.',
    ]);
    expect(c.actionGroups[1].options.map((option) => option.name)).toEqual(['Top Up Principal', 'Liquidate Interest']);
    c.doAction('Top Up Principal');
    expect(dialog.open).not.toHaveBeenCalled();
    expect(service.executeBancroCommand).not.toHaveBeenCalled();
  });
  it('shows event outcomes and journals and binds recovery to the selected event', () => {
    const event = {
      id: 12,
      eventType: 'topupPrincipal',
      eventStatus: 'ACTIVE',
      accountingStatus: 'FAILED',
      nativeSyncStatus: 'PENDING',
      requiresAccountingPosting: true,
      hasNativeMovements: false,
      amount: 100,
      accountingErrorMessage: 'Synthetic mapping failure',
      effectiveDate: [2026, 12, 2],
    };
    service.getBancroDetails.and.returnValue(of({ events: [event] }));
    render();
    expect(fixture.nativeElement.querySelector('.event-history').textContent).toContain('Synthetic mapping failure');
    expect(fixture.nativeElement.querySelector('.event-history').textContent).toContain('NGN');
    fixture.componentInstance.recoverEvent(event, true);
    expect(dialog.open.calls.mostRecent().args[1].data).toEqual(
      jasmine.objectContaining({ command: 'reverseBancroEvent', eventId: 12, title: 'Cancel unposted event' }),
    );
    expect(service.executeBancroCommand).not.toHaveBeenCalled();
  });
  it('never exposes cancellation for posted, partially synced, reversed or rate-change events', () => {
    render();
    const c = fixture.componentInstance;
    const event = {
      eventType: 'topupPrincipal',
      eventStatus: 'ACTIVE',
      accountingStatus: 'FAILED',
      requiresAccountingPosting: true,
      hasNativeMovements: false,
      nativeSyncStatus: 'FAILED',
    };
    expect(c.canCancelEvent(event)).toBe(true);
    for (const change of [
      { hasNativeMovements: true },
      { nativeSyncStatus: 'POSTED' },
      { accountingStatus: 'POSTED' },
      { eventStatus: 'REVERSED' },
      { eventType: 'changeInterestRate' },
      { requiresAccountingPosting: undefined as boolean },
      { hasNativeMovements: undefined as boolean },
    ]) {
      expect(c.canCancelEvent({ ...event, ...change })).toBe(false);
    }
    c.recoverEvent(event, true);
    expect(dialog.open).not.toHaveBeenCalled();
  });
  it('reviews only the latest fully posted movement on an active deposit', () => {
    model.status.value = 'Active';
    const event = {
      id: 20,
      eventType: 'topupPrincipal',
      eventStatus: 'ACTIVE',
      accountingStatus: 'POSTED',
      nativeSyncStatus: 'POSTED',
      hasNativeMovements: true,
    };
    const older = { ...event, id: 19 };
    service.getBancroDetails.and.returnValue(of({ events: [event, older] }));
    render();
    const c = fixture.componentInstance;
    expect(c.canReviewReversal(event)).toBe(true);
    expect(c.canReviewReversal(older)).toBe(false);
    c.reviewReversal(event);
    expect(dialog.open.calls.mostRecent().args[1].data).toEqual(
      jasmine.objectContaining({ title: 'Reverse posted movement', eventId: 20, postedReversal: true }),
    );
    expect(service.executeBancroCommand).not.toHaveBeenCalled();
    model.status.value = 'Prematurely Closed';
    expect(c.canReviewReversal(event)).toBe(false);
  });
  it('hides recovery and journal actions from account-only readers', () => {
    permissions = ['READ_FIXEDDEPOSITACCOUNT'];
    service.getBancroDetails.and.returnValue(
      of({
        events: [
          {
            id: 12,
            accountingStatus: 'FAILED',
            nativeSyncStatus: 'PENDING',
            eventType: 'topupPrincipal',
            requiresAccountingPosting: true,
            hasNativeMovements: false,
            accountingReference: 'BFD-12',
          },
        ],
      }),
    );
    render();
    expect(fixture.nativeElement.querySelector('.event-actions').textContent.trim()).toBe('');
  });
  it('does not offer the legacy reversal menu for a posted native movement', () => {
    const config = new FixedDepositsButtonsConfiguration('Active');
    config.applyBancroCapabilities({
      events: [
        {
          accountingStatus: 'POSTED',
          isReversible: true,
          requiresAccountingPosting: true,
          hasNativeMovements: true,
          nativeSyncStatus: 'POSTED',
        },
      ],
    });
    expect(config.options.some((option) => option.name === 'Reverse Bancro Event')).toBe(false);
  });
  it('pages recorded events without dropping zero amounts or showing duplicate rows', () => {
    const events = Array.from({ length: 12 }, (_, index) => ({ id: index + 1, amount: 0 }));
    service.getBancroDetails.and.returnValue(of({ events }));
    render();
    expect(fixture.componentInstance.visibleEvents.length).toBe(10);
    fixture.componentInstance.eventPage = 1;
    fixture.detectChanges();
    expect(fixture.componentInstance.visibleEvents.map((event) => event.id)).toEqual([11, 12]);
    expect(fixture.nativeElement.querySelector('.event-history').textContent).toContain('0.00');
  });
  it('shows the cancellation outcome instead of the resolved posting error', () => {
    service.getBancroDetails.and.returnValue(
      of({
        events: [
          {
            id: 12,
            amount: 100,
            eventStatus: 'REVERSED',
            accountingStatus: 'REVERSED',
            accountingErrorMessage: 'Old inactive payout error',
            accountingLastResult: 'Reversed without journal entries. Cancelled by request.',
          },
        ],
      }),
    );
    render();
    const outcome = fixture.nativeElement.querySelector('.event-outcome').textContent;
    expect(outcome).toContain('Cancelled by request');
    expect(outcome).not.toContain('Old inactive payout error');
    expect(fixture.componentInstance.canRetryEvent(fixture.componentInstance.events[0])).toBe(false);
  });
  it('distinguishes adjusted principal from original deposit in the actual header', () => {
    render();
    const values = fixture.nativeElement.querySelectorAll('.fd-summary-values dd');
    expect(values[1].textContent).toContain('1,100.00');
    expect(values[2].textContent).toContain('1,000.00');
    expect(fixture.nativeElement.querySelector('h1').textContent).toContain('Fixed deposit review');
    expect(fixture.nativeElement.querySelector('.profile-image')).toBeNull();
  });
  for (const status of ['Rejected', 'Withdrawn by applicant', 'Submitted and pending approval', 'Premature Closed']) {
    it('shows persistent status text for ' + status, () => {
      model.status = {
        value: status,
        active: false,
        rejected: status === 'Rejected',
        submittedAndPendingApproval: status === 'Submitted and pending approval',
        prematureClosed: status === 'Premature Closed',
      };
      render();
      expect(fixture.nativeElement.querySelector('.fd-status').textContent).toBe(status);
    });
  }
  it('shows zero current principal for a closed account and preserves its original deposit', () => {
    model.status = { value: 'Premature Closed', prematureClosed: true };
    model.summary.accountBalance = 0;
    render();
    expect(fixture.componentInstance.displayCurrentPrincipal).toBe(0);
    expect(fixture.componentInstance.displayOriginalDepositAmount).toBe(1000);
  });
  it('does not replace a legitimate zero principal with the original amount', () => {
    service.getBancroDetails.and.returnValue(of({ currentPrincipalBalance: 0, principalBalance: 0 }));
    render();
    expect(fixture.componentInstance.displayCurrentPrincipal).toBe(0);
  });
  it('falls back to booked principal when the extension is unavailable', () => {
    service.getBancroDetails.and.returnValue(of(null));
    render();
    expect(fixture.componentInstance.displayCurrentPrincipal).toBe(1000);
  });
  it('uses consistent outline icons on the visible account buttons', () => {
    render();
    expect(fixture.nativeElement.querySelectorAll('.fd-actions button mifosx-bancro-icon svg').length).toBe(4);
  });
  it('does not post a command again after the popup completes', () => {
    render();
    const c = fixture.componentInstance;
    spyOn(c, 'reload');
    c.doAction('Top Up Principal');
    expect(dialog.open.calls.mostRecent().args[1].data.activatedOnDate).toEqual([2026, 12, 2]);
    closed.next({ completed: true, refresh: true, message: 'Completed' });
    expect(service.executeBancroCommand).not.toHaveBeenCalled();
    expect(c.reload).toHaveBeenCalled();
  });
  it('closing a command popup without submitting does not reload or post', () => {
    render();
    const c = fixture.componentInstance;
    spyOn(c, 'reload');
    c.doAction('Top Up Principal');
    closed.next(undefined);
    expect(service.executeBancroCommand).not.toHaveBeenCalled();
    expect(c.reload).not.toHaveBeenCalled();
  });
  it('returns to the client only after confirmed deletion', () => {
    render();
    const router = TestBed.inject(Router);
    spyOn(router, 'navigate').and.returnValue(Promise.resolve(true));
    fixture.componentInstance.doAction('Delete');
    closed.next(undefined);
    expect(router.navigate).not.toHaveBeenCalled();
    closed.next({ completed: true });
    expect(router.navigate).toHaveBeenCalledWith(['/clients', 1116, 'general']);
    expect(service.deleteFixedDepositsAccount).not.toHaveBeenCalled();
  });
});
