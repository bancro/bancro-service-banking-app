import { ComponentFixture, TestBed } from '@angular/core/testing';
import { SharedModule } from 'app/shared/shared.module';
import { Subject, of } from 'rxjs';
import { SettingsService } from 'app/settings/settings.service';
import { ClientsService } from 'app/clients/clients.service';
import { FixedDepositsService } from '../../fixed-deposits.service';
import { FixedDepositAccountDetailsStepComponent } from './fixed-deposit-account-details-step.component';

describe('Fixed deposit funding selection', () => {
  let fixture: ComponentFixture<FixedDepositAccountDetailsStepComponent>;
  let component: FixedDepositAccountDetailsStepComponent;
  let accounts: Subject<any>;
  let product: Subject<any>;
  let services: any;
  const funding = (id: number, currency = 'NGN', type = 100, active = true) => ({
    id,
    accountNo: 'QA-' + id,
    productName: 'Savings',
    currency: { code: currency },
    status: { active },
    depositType: { id: type },
  });
  beforeEach(async () => {
    accounts = new Subject();
    product = new Subject();
    services = { getFixedDepositsAccountTemplate: jasmine.createSpy().and.returnValue(product) };
    await TestBed.configureTestingModule({
      imports: [SharedModule],
      declarations: [FixedDepositAccountDetailsStepComponent],
      providers: [
        { provide: FixedDepositsService, useValue: services },
        { provide: ClientsService, useValue: { getClientAccountData: () => accounts } },
        { provide: SettingsService, useValue: { businessDate: new Date(2026, 11, 3) } },
      ],
    }).compileComponents();
    fixture = TestBed.createComponent(FixedDepositAccountDetailsStepComponent);
    component = fixture.componentInstance;
    component.fixedDepositsAccountTemplate = {
      clientId: 1116,
      depositProductId: 23,
      linkedAccount: { id: 63 },
      timeline: { submittedOnDate: [2026, 12, 2] },
      productOptions: [{ id: 23, name: 'Review product' }],
      fieldOfficerId: 7,
    };
    fixture.detectChanges();
  });
  const data = { currency: { code: 'NGN' }, fieldOfficerOptions: [{ id: 7, displayName: 'Review officer' }] };
  function loadProduct() {
    product.next(data);
    fixture.detectChanges();
  }
  function loadAccounts() {
    accounts.next({
      savingsAccounts: [funding(63), funding(64, 'USD'), funding(65, 'NGN', 200), funding(66, 'NGN', 100, false)],
    });
    fixture.detectChanges();
  }
  it('keeps saved funding while product responds before accounts', async () => {
    loadProduct();
    expect(component.fixedDepositAccountDetailsForm.get('fundingSavingsAccountId').value).toBe(63);
    expect(component.canContinue).toBe(false);
    loadAccounts();
    await fixture.whenStable();
    expect(component.canContinue).toBe(true);
    expect(component.fixedDepositAccountDetails.linkAccountId).toBe(63);
  });
  it('keeps saved funding when accounts respond first and restores the saved date', () => {
    loadAccounts();
    loadProduct();
    expect(component.fixedDepositAccountDetailsForm.get('submittedOnDate').value).toBe('2026-12-02');
    expect(component.fixedDepositAccountDetails.linkAccountId).toBe(63);
    expect(component.fixedDepositAccountDetails.fieldOfficerId).toBe(7);
  });
  it('offers only active savings accounts in the product currency', () => {
    loadAccounts();
    loadProduct();
    expect(component.fundingSavingsAccountData.map((x) => x.id)).toEqual([63]);
    expect(fixture.nativeElement.querySelectorAll('mat-form-field').length).toBe(0);
  });
  it('clears an ineligible saved account with an explanation', () => {
    accounts.next({ savingsAccounts: [funding(64)] });
    loadProduct();
    expect(component.fixedDepositAccountDetailsForm.get('fundingSavingsAccountId').value).toBe('');
    expect(fixture.nativeElement.textContent).toContain('previously selected funding account is not eligible');
    expect(component.canContinue).toBe(false);
  });
  it('ignores an older product request after a newer selection', () => {
    const newer = new Subject<any>();
    services.getFixedDepositsAccountTemplate.and.returnValue(newer);
    component.fixedDepositAccountDetailsForm.get('productId').setValue(24);
    newer.next({ ...data, currency: { code: 'USD' } });
    product.next(data);
    loadAccounts();
    expect(component.selectedProductCurrencyCode).toBe('USD');
    expect(component.fundingSavingsAccountData.map((x) => x.id)).toEqual([64]);
  });
  it('retains saved funding and blocks continuation after product failure, then allows retry', async () => {
    loadAccounts();
    product.error(new Error('offline'));
    fixture.detectChanges();
    expect(component.canContinue).toBe(false);
    expect(component.fixedDepositAccountDetailsForm.get('fundingSavingsAccountId').value).toBe(63);
    services.getFixedDepositsAccountTemplate.and.returnValue(of(data));
    component.retryProduct();
    fixture.detectChanges();
    await fixture.whenStable();
    expect(component.canContinue).toBe(true);
    expect(component.productError).toBe('');
  });
  it('blocks continuation when funding data fails', () => {
    accounts.error(new Error('offline'));
    loadProduct();
    expect(component.canContinue).toBe(false);
    expect(fixture.nativeElement.textContent).toContain('Retry before continuing');
  });
  it('rejects a submission date after the business date', () => {
    loadAccounts();
    loadProduct();
    component.fixedDepositAccountDetailsForm.get('submittedOnDate').setValue('2026-12-04');
    fixture.detectChanges();
    expect(component.canContinue).toBe(false);
    expect(fixture.nativeElement.querySelector('input[type=date]').max).toBe('2026-12-03');
  });
  it('unsubscribes when leaving the form', () => {
    fixture.destroy();
    expect(accounts.observers.length).toBe(0);
    expect(product.observers.length).toBe(0);
  });
  it('rejects draft funding that is inactive or in another currency before replacing entries', async () => {
    loadAccounts();
    loadProduct();
    const pending = component.draftFundingAccounts(data, { fundingSavingsAccountId: 63 });
    accounts.next({ savingsAccounts: [funding(63, 'USD')] });
    let rejected = false;
    try {
      await pending;
    } catch (_) {
      rejected = true;
    }
    expect(rejected).toBe(true);
    expect(component.fixedDepositAccountDetailsForm.get('submittedOnDate').value).toBe('2026-12-02');
  });
  it('restores product readiness with eligible funding without another product request', async () => {
    const pending = component.draftFundingAccounts(data, { fundingSavingsAccountId: 63 });
    accounts.next({ savingsAccounts: [funding(63), funding(64, 'USD')] });
    const current = await pending;
    component.restoreDraftProduct(data, current);
    component.fixedDepositAccountDetailsForm.patchValue(
      { productId: 23, fundingSavingsAccountId: 63 },
      { emitEvent: false },
    );
    fixture.detectChanges();
    await fixture.whenStable();
    expect(component.canContinue).toBe(true);
    expect(component.fundingSavingsAccountData.map((account) => account.id)).toEqual([63]);
  });
});
