import { OverlayModule } from '@angular/cdk/overlay';
import { AccountSelectComponent, AccountOptionComponent } from 'app/shared/account-select/account-select.component';
import { TestBed } from '@angular/core/testing';
import { ActivatedRoute, Router } from '@angular/router';
import { of, Subject, throwError } from 'rxjs';
import { DirectivesModule } from 'app/directives/directives.module';
import { AuthenticationService } from 'app/core/authentication/authentication.service';
import { SettingsService } from 'app/settings/settings.service';
import { Dates } from 'app/core/utils/dates';
import { FixedDepositsService } from '../../fixed-deposits.service';
import { PrematureCloseFixedDepositsAccountComponent } from './premature-close-fixed-deposits-account.component';
describe('Native fixed deposit settlement', () => {
  let fixture: any;
  let c: PrematureCloseFixedDepositsAccountComponent;
  let service: any;
  let router: any;
  let result: any;
  beforeEach(async () => {
    result = {
      id: 71,
      maturityAmount: 995.8,
      onAccountClosureOptions: [
        { id: 100, value: 'Withdraw deposit' },
        { id: 200, value: 'Transfer to savings' },
      ],
      savingsAccounts: [{ id: 70, accountNo: '00070', productName: 'Savings' }],
      paymentTypeOptions: [{ id: 4, name: 'Cash' }],
    };
    service = {
      getFixedDepositsAccountData: jasmine
        .createSpy()
        .and.returnValue(of({ currency: { code: 'NGN' }, timeline: { activatedOnDate: [2026, 12, 2] } })),
      executeFixedDepositsAccountCommand: jasmine
        .createSpy()
        .and.callFake((_id: any, command: string) =>
          of(command === 'calculatePrematureAmount' ? result : { resourceId: 71 }),
        ),
    };
    router = { navigate: jasmine.createSpy().and.returnValue(Promise.resolve(true)) };
    await TestBed.configureTestingModule({
      declarations: [PrematureCloseFixedDepositsAccountComponent, AccountSelectComponent, AccountOptionComponent],
      imports: [DirectivesModule, OverlayModule],
      providers: [
        { provide: ActivatedRoute, useValue: { parent: { snapshot: { params: { fixedDepositAccountId: '71' } } } } },
        { provide: Router, useValue: router },
        { provide: FixedDepositsService, useValue: service },
        { provide: SettingsService, useValue: { businessDate: new Date(2026, 11, 3), language: { code: 'en' } } },
        { provide: Dates, useValue: { formatDate: () => '2026-12-03' } },
        { provide: AuthenticationService, useValue: { getCredentials: () => ({ permissions: ['ALL_FUNCTIONS'] }) } },
      ],
    }).compileComponents();
    fixture = TestBed.createComponent(PrematureCloseFixedDepositsAccountComponent);
    c = fixture.componentInstance;
    fixture.detectChanges();
  });
  function preview() {
    c.calculatePrematureAmount();
    fixture.detectChanges();
  }
  async function transfer() {
    preview();
    c.prematureCloseAccountForm.patchValue({ onAccountClosureId: 200, toSavingsAccountId: 70 });
    fixture.detectChanges();
    await fixture.whenStable();
    fixture.detectChanges();
  }
  it('renders native fields and icon buttons', () => {
    expect(c.accountId).toBe('71');
    expect(fixture.nativeElement.querySelector('h1').textContent).toContain('Premature closure');
    expect(fixture.nativeElement.querySelector('mat-form-field')).toBeNull();
    expect(fixture.nativeElement.querySelectorAll('button mifosx-bancro-icon').length).toBe(3);
  });
  it('requires a current preview and valid business date', () => {
    expect(c.canSubmit).toBe(false);
    c.prematureCloseAccountForm.get('closedOnDate').setValue('2026-12-04');
    preview();
    expect(service.executeFixedDepositsAccountCommand).not.toHaveBeenCalled();
    c.prematureCloseAccountForm.get('closedOnDate').setValue('2026-12-01');
    expect(c.dateValid).toBe(false);
  });
  it('shows final net settlement and currency', () => {
    preview();
    expect(fixture.nativeElement.querySelector('.settlement-total').textContent).toContain('995.80');
    expect(c.currencyCode).toBe('NGN');
  });
  it('invalidates preview when date changes', async () => {
    await transfer();
    expect(c.canSubmit).toBe(true);
    c.prematureCloseAccountForm.get('closedOnDate').setValue('2026-12-02');
    expect(c.preview).toBeNull();
    expect(c.canSubmit).toBe(false);
  });
  it('shows the backend clawback and tax breakdown without recalculating money in the browser', () => {
    result.prematureSettlement = {
      accountBalance: 1000,
      interestPosted: 5,
      earnedInterest: 0.33,
      interestAdjustment: -4.67,
      priorWithholding: 0.5,
      finalTax: 0.03,
      netSettlement: 995.8,
    };
    preview();
    const text = fixture.nativeElement.querySelector('.settlement-breakdown').textContent;
    expect(text).toContain('-4.67');
    expect(text).toContain('0.50');
    expect(text).toContain('0.03');
    expect(fixture.nativeElement.querySelectorAll('.settlement-breakdown dd').length).toBe(6);
  });
  it('discards stale preview responses', () => {
    const pending = new Subject();
    service.executeFixedDepositsAccountCommand.and.returnValue(pending);
    preview();
    c.prematureCloseAccountForm.get('closedOnDate').setValue('2026-12-02');
    pending.next(result);
    expect(c.preview).toBeNull();
    pending.complete();
  });
  it('requires a listed destination or payment and clears stale mode fields', async () => {
    await transfer();
    expect(c.canSubmit).toBe(true);
    c.prematureCloseAccountForm.get('toSavingsAccountId').setValue(999);
    expect(c.canSubmit).toBe(false);
    c.prematureCloseAccountForm.get('onAccountClosureId').setValue(100);
    expect(c.prematureCloseAccountForm.value.toSavingsAccountId).toBeNull();
    expect(c.canSubmit).toBe(false);
    c.prematureCloseAccountForm.get('paymentTypeId').setValue(4);
    expect(c.canSubmit).toBe(true);
  });
  it('prevents duplicate closure and preserves form values', async () => {
    await transfer();
    const pending = new Subject();
    service.executeFixedDepositsAccountCommand.and.returnValue(pending);
    const before = JSON.stringify(c.prematureCloseAccountForm.value);
    c.submit();
    c.submit();
    c.cancel();
    expect(service.executeFixedDepositsAccountCommand.calls.count()).toBe(2);
    expect(router.navigate).not.toHaveBeenCalled();
    expect(JSON.stringify(c.prematureCloseAccountForm.value)).toBe(before);
    pending.next({ resourceId: 71 });
    pending.complete();
    expect(router.navigate).toHaveBeenCalled();
  });
  it('retains server validation and inputs', async () => {
    await transfer();
    service.executeFixedDepositsAccountCommand.and.returnValue(
      throwError({ status: 400, error: { errors: [{ defaultUserMessage: 'Choose an active destination' }] } }),
    );
    c.submit();
    expect(c.error).toContain('active destination');
    expect(c.prematureCloseAccountForm.value.toSavingsAccountId).toBe(70);
    expect(c.uncertain).toBe(false);
  });
  it('locks uncertain closure instead of allowing duplicate submission', async () => {
    await transfer();
    service.executeFixedDepositsAccountCommand.and.returnValue(throwError({ status: 0 }));
    c.submit();
    expect(c.uncertain).toBe(true);
    expect(c.canSubmit).toBe(false);
  });
  it('does not navigate on a foreign resource', async () => {
    await transfer();
    service.executeFixedDepositsAccountCommand.and.returnValue(of({ resourceId: 72 }));
    c.submit();
    expect(c.uncertain).toBe(true);
    expect(router.navigate).not.toHaveBeenCalled();
  });
  it('keeps pending approval visible', async () => {
    await transfer();
    service.executeFixedDepositsAccountCommand.and.returnValue(of({ commandId: 9 }));
    c.submit();
    expect(c.notice).toContain('approval');
    expect(c.canSubmit).toBe(false);
    expect(router.navigate).not.toHaveBeenCalled();
  });
  it('Cancel does not submit a closure', () => {
    c.cancel();
    expect(service.executeFixedDepositsAccountCommand).not.toHaveBeenCalled();
    expect(router.navigate).toHaveBeenCalled();
  });
});
