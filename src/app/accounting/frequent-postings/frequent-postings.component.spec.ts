import { ComponentFixture, TestBed, waitForAsync } from '@angular/core/testing';
import { ActivatedRoute } from '@angular/router';
import { of, Subject } from 'rxjs';
import { AuthenticationService } from '../../core/authentication/authentication.service';
import { SettingsService } from '../../settings/settings.service';
import { SharedModule } from '../../shared/shared.module';
import { AccountingService } from '../accounting.service';
import { FrequentPostingsComponent } from './frequent-postings.component';

describe('Native Frequent Postings', () => {
  let fixture: ComponentFixture<FrequentPostingsComponent>;
  let request: Subject<any>;
  let accounting: any;
  const rule = { id: 8, name: 'Test rule', allowMultipleDebitEntries: true, allowMultipleCreditEntries: false,
    debitAccounts: [{ id: 101, name: 'Cash' }], creditAccounts: [{ id: 202, name: 'Income' }] };

  beforeEach(waitForAsync(() => {
    request = new Subject<any>();
    accounting = { createJournalEntry: jasmine.createSpy('createJournalEntry').and.returnValue(request) };
    TestBed.configureTestingModule({
      declarations: [FrequentPostingsComponent], imports: [SharedModule],
      providers: [
        { provide: AccountingService, useValue: accounting },
        { provide: AuthenticationService, useValue: { getCredentials: () => ({ permissions: ['CREATE_JOURNALENTRY'] }) } },
        { provide: SettingsService, useValue: { businessDate: new Date(2026, 11, 4), language: { code: 'en' }, dateFormat: 'dd MMMM yyyy' } },
        { provide: ActivatedRoute, useValue: { data: of({ offices: [{ id: 1, name: 'Head Office' }], accountingRules: [rule],
          currencies: { selectedCurrencyOptions: [{ code: 'NGN', displayLabel: 'Nigerian Naira' }] }, paymentTypes: [] }) } }
      ], errorOnUnknownElements: true, errorOnUnknownProperties: true
    }).compileComponents();
  }));
  beforeEach(() => {
    fixture = TestBed.createComponent(FrequentPostingsComponent);
    fixture.detectChanges();
  });
  afterEach(() => request.complete());

  it('loads permitted ledger accounts from the selected native rule option and retains multi-entry limits', () => {
    const page: HTMLElement = fixture.nativeElement;
    expect(page.querySelector('mat-form-field, mat-card, mat-select')).toBeNull();
    const select = page.querySelector('#posting-accountingRule') as HTMLSelectElement;
    select.selectedIndex = 1;
    select.dispatchEvent(new Event('change'));
    fixture.detectChanges();
    expect(fixture.componentInstance.frequentPostingsForm.value.accountingRule).toEqual(rule);
    expect(page.querySelector('#debits-account-0').textContent).toContain('Cash');
    const add = Array.from(page.querySelectorAll('button')).find(b => b.textContent.includes('Add debit'));
    expect(add).toBeTruthy();
    expect(page.textContent).not.toContain('Add credit entry');
    add.click();
    fixture.detectChanges();
    expect(fixture.componentInstance.debits.length).toBe(2);
    fixture.componentInstance.frequentPostingsForm.controls.accountingRule.setValue('');
    fixture.detectChanges();
    expect(fixture.componentInstance.debits.length).toBe(0);
  });

  it('preserves the journal payload and configured date format and blocks duplicate submission', () => {
    const component = fixture.componentInstance;
    component.submit();
    expect(accounting.createJournalEntry).not.toHaveBeenCalled();
    component.frequentPostingsForm.patchValue({ officeId: 1, accountingRule: rule, currencyCode: 'NGN',
      transactionDate: new Date(2026, 11, 3), referenceNumber: 'TEST-ONLY' });
    component.debits.at(0).setValue({ glAccountId: 101, amount: 50 });
    component.credits.at(0).setValue({ glAccountId: 202, amount: 50 });
    component.submit();
    component.submit();
    fixture.detectChanges();
    expect(accounting.createJournalEntry).toHaveBeenCalledTimes(1);
    expect(accounting.createJournalEntry.calls.mostRecent().args[0]).toEqual(jasmine.objectContaining({
      accountingRule: 8, officeId: 1, currencyCode: 'NGN', transactionDate: '03 December 2026',
      debits: [{ glAccountId: 101, amount: 50 }], credits: [{ glAccountId: 202, amount: 50 }],
      referenceNumber: 'TEST-ONLY', locale: 'en', dateFormat: 'dd MMMM yyyy'
    }));
    expect((fixture.nativeElement.querySelector('button[type="submit"]') as HTMLButtonElement).disabled).toBe(true);
    request.complete();
    expect(component.submitting).toBe(false);
  });
});
