import { UntypedFormBuilder } from '@angular/forms';
import { fakeAsync, tick } from '@angular/core/testing';
import { BehaviorSubject, Subject } from 'rxjs';
import { CreateJournalEntryComponent } from './create-journal-entry/create-journal-entry.component';
import { FrequentPostingsComponent } from './frequent-postings/frequent-postings.component';
import { JournalPostingFormDirective } from './journal-posting-form';

for (const frequent of [false, true]) {
  describe(frequent ? 'Native frequent postings' : 'Native journal creation', () => {
    let c: JournalPostingFormDirective;
    let route: BehaviorSubject<any>;
    let response: Subject<any>;
    let service: any;
    let router: any;
    let grants: string[];
    let data: any;
    beforeEach(() => {
      grants = ['CREATE_JOURNALENTRY'];
      response = new Subject();
      service = { createJournalEntry: jasmine.createSpy().and.returnValue(response) };
      router = { navigate: jasmine.createSpy() };
      data = {
        offices: [{ id: 1, name: 'Head Office' }],
        currencies: {
          selectedCurrencyOptions: [
            { code: 'NGN', decimalPlaces: 2 },
            { code: 'JPY', decimalPlaces: 0 },
          ],
        },
        paymentTypes: [{ id: 2, name: 'Cash' }],
        glAccounts: [
          { id: 7, name: 'Cash', glCode: '100', usage: { id: 1 } },
          { id: 8, name: 'Other', glCode: '200', usage: { id: 1 } },
          { id: 9, disabled: true },
          { id: 10, usage: { id: 2 } },
          { id: 11, manualEntriesAllowed: false },
        ],
        accountingRules: [
          {
            id: 3,
            name: 'Test',
            allowMultipleDebitEntries: true,
            allowMultipleCreditEntries: true,
            debitAccounts: [{ id: 7 }],
            creditAccounts: [{ id: 8 }],
          },
        ],
      };
      route = new BehaviorSubject(data);
      const args: [any, any, any, any, any, any] = [
        new UntypedFormBuilder(),
        service,
        { businessDate: new Date(2026, 11, 3), language: { code: 'en' } },
        { data: route },
        router,
        { getCredentials: () => ({ permissions: grants }) },
      ];
      c = frequent
        ? new FrequentPostingsComponent(...args)
        : new CreateJournalEntryComponent(
            ...args,
            { open: () => ({ afterClosed: () => new Subject() }) } as any,
            {} as any,
            {} as any,
          );
      c.ngOnInit();
    });
    afterEach(() => c.ngOnDestroy());
    function fill() {
      if (frequent) {
        c.form.get('accountingRule').setValue(data.accountingRules[0]);
      }
      c.form.patchValue({
        officeId: 1,
        currencyCode: 'NGN',
        transactionDate: '2026-12-03',
        debits: [{ glAccountId: 7, amount: '0.30' }],
        credits: [{ glAccountId: 8, amount: '0.30' }],
      });
    }
    it('starts safely and excludes unavailable manual posting accounts', () => {
      expect(c.maxDate).toBe('2026-12-03');
      expect(c.glAccountData.map((a) => a.id)).toEqual([7, 8]);
      expect(c.balanced).toBe(false);
      c.submit();
      expect(service.createJournalEntry).not.toHaveBeenCalled();
    });
    it('balances decimal sums without floating point drift', () => {
      fill();
      c.debits.at(0).get('amount').setValue('0.10');
      c.addAffectedGLEntry(c.debits);
      c.debits.at(1).patchValue({ glAccountId: 7, amount: '0.20' });
      expect(c.balanced).toBe(true);
      expect(c.totalLabel(c.debits)).toBe('0.30');
      c.submit();
      expect(service.createJournalEntry).toHaveBeenCalledTimes(1);
    });
    it('groups large totals without changing the submitted amount', () => {
      fill();
      c.debits.at(0).get('amount').setValue('1234567.89');
      c.credits.at(0).get('amount').setValue('1234567.89');
      expect(c.totalLabel(c.debits)).toBe('1,234,567.89');
      expect(c.total(c.debits)).toBe(123456789);
      expect(c.balanced).toBe(true);
      c.form.get('currencyCode').setValue('JPY');
      c.debits.at(0).get('amount').setValue('1234567');
      expect(c.totalLabel(c.debits)).toBe('1,234,567');
    });
    it('rejects negative, zero, malformed and excessive precision amounts', () => {
      fill();
      for (const amount of ['-1', '0', 'NaN', '1e3', '1,000', '0.001', '999999999999999999']) {
        c.debits.at(0).get('amount').setValue(amount);
        c.submit();
      }
      expect(service.createJournalEntry).not.toHaveBeenCalled();
    });
    it('rejects unequal totals and honours zero-decimal currency', () => {
      fill();
      c.debits.at(0).get('amount').setValue('0.4');
      c.submit();
      expect(c.error).toContain('match');
      c.form.get('currencyCode').setValue('JPY');
      expect(c.units('1.1')).toBeNull();
      expect(c.units('1.00')).toBe(1);
    });
    it('rejects invalid dates, future dates and unknown options', () => {
      fill();
      for (const date of ['2026-02-30', '2026-12-04', '1999-12-31']) {
        c.form.get('transactionDate').setValue(date);
        c.submit();
      }
      fill();
      c.form.get('officeId').setValue(999);
      c.submit();
      fill();
      c.form.get('currencyCode').setValue('UNKNOWN');
      c.submit();
      fill();
      c.form.get('paymentTypeId').setValue(999);
      c.submit();
      expect(service.createJournalEntry).not.toHaveBeenCalled();
    });
    it('rejects unknown accounts and overlong supporting fields', () => {
      fill();
      c.debits.at(0).get('glAccountId').setValue(999);
      c.submit();
      fill();
      c.form.get('comments').setValue('x'.repeat(501));
      c.submit();
      expect(service.createJournalEntry).not.toHaveBeenCalled();
    });
    it('checks permission at submission and prevents row edits when locked', () => {
      fill();
      grants = [];
      c.submit();
      c.addAffectedGLEntry(c.debits);
      expect(c.debits.length).toBe(1);
      expect(service.createJournalEntry).not.toHaveBeenCalled();
    });
    it('sends a fresh payload once and navigates only to a confirmed transaction', () => {
      fill();
      const before = JSON.stringify(c.form.value);
      c.submit();
      c.submit();
      c.cancel();
      expect(service.createJournalEntry).toHaveBeenCalledTimes(1);
      expect(router.navigate).not.toHaveBeenCalled();
      const payload = service.createJournalEntry.calls.mostRecent().args[0];
      expect(payload.debits[0].amount).toBe(0.3);
      expect(payload.dateFormat).toBe('yyyy-MM-dd');
      expect(payload.paymentTypeId).toBeUndefined();
      if (frequent) {
        expect(payload.accountingRule).toBe(3);
      }
      expect(JSON.stringify(c.form.value)).toBe(before);
      response.next({ transactionId: 'test-tx' });
      response.complete();
      expect(router.navigate).toHaveBeenCalledWith(['/accounting/journal-entries/transactions/view', 'test-tx']);
      c.submit();
      expect(service.createJournalEntry).toHaveBeenCalledTimes(1);
    });
    it('preserves approval queue status without claiming posting', () => {
      fill();
      c.submit();
      response.next({ commandId: 3 });
      response.complete();
      expect(c.notice).toContain('approval');
      expect(router.navigate).not.toHaveBeenCalled();
      c.submit();
      expect(service.createJournalEntry).toHaveBeenCalledTimes(1);
    });
    it('does not claim posting when approval rolls back a returned transaction ID', () => {
      fill();
      c.submit();
      response.next({ transactionId: 'pending-tx', rollbackTransaction: true });
      response.complete();
      expect(c.notice).toContain('approval');
      expect(router.navigate).not.toHaveBeenCalled();
    });
    it('identifies the rejected tagged accounting leg and retains entries', () => {
      fill();
      c.submit();
      response.error({
        status: 403,
        error: {
          errors: [
            {
              userMessageGlobalisationCode: 'error.msg.glJournalEntry.invalid.rule.account',
              defaultUserMessage: 'Debit accounts: choose an account matching this rule.',
            },
          ],
        },
      });
      expect(c.error).toContain('Accounting /');
      expect(c.error).toContain('Debit accounts');
      expect(c.form.value.debits[0].amount).toBe('0.30');
    });
    it('retains rejected input for correction', () => {
      fill();
      c.submit();
      response.error({ status: 400 });
      expect(c.uncertain).toBe(false);
      expect(c.form.value.debits[0].amount).toBe('0.30');
      expect(c.error).toContain('rejected');
    });
    it('blocks repeat posting after a server/network uncertainty', () => {
      fill();
      c.submit();
      response.error({ status: 500 });
      expect(c.uncertain).toBe(true);
      c.submit();
      expect(service.createJournalEntry).toHaveBeenCalledTimes(1);
      c.cancel();
      expect(router.navigate).toHaveBeenCalledWith(['/accounting/journal-entries']);
    });
    it('treats a timeout as unconfirmed and preserves the draft', fakeAsync(() => {
      fill();
      c.submit();
      tick(30001);
      expect(c.submitting).toBe(false);
      expect(c.uncertain).toBe(true);
      expect(c.form.value.debits[0].amount).toBe('0.30');
    }));
    it('cancels stale requests on route changes and teardown', () => {
      fill();
      c.submit();
      route.next({ ...data });
      response.next({ transactionId: 'stale' });
      expect(router.navigate).not.toHaveBeenCalled();
      expect(c.form.value.officeId).toBeNull();
    });
    it('keeps one line per side and allows cancel without submission', () => {
      fill();
      c.removeAffectedGLEntry(c.debits, 0);
      expect(c.debits.length).toBe(1);
      c.addAffectedGLEntry(c.debits);
      c.removeAffectedGLEntry(c.debits, -1);
      expect(c.debits.length).toBe(2);
      c.removeAffectedGLEntry(c.debits, 1);
      expect(c.debits.length).toBe(1);
      c.cancel();
      expect(service.createJournalEntry).not.toHaveBeenCalled();
      expect(router.navigate).toHaveBeenCalledWith(['/accounting/journal-entries']);
    });
    if (frequent) {
      it('clears stale rows and auto-selects single accounts on rule changes', () => {
        fill();
        expect(c.debits.at(0).value.glAccountId).toBe(7);
        c.form.get('accountingRule').setValue(null);
        expect(c.debits.length).toBe(0);
        expect(c.creditAccountData).toEqual([]);
        c.form.get('accountingRule').setValue(data.accountingRules[0]);
        expect(c.debits.at(0).value.amount).toBe('');
      });
      it('enforces single-line rule limits and rejects forged rule objects', () => {
        data.accountingRules[0].allowMultipleDebitEntries = false;
        fill();
        c.addAffectedGLEntry(c.debits);
        expect(c.debits.length).toBe(1);
        c.debits.push(c.createAffectedGLEntryForm());
        c.debits.at(1).patchValue({ glAccountId: 7, amount: '0.3' });
        c.credits.at(0).get('amount').setValue('0.6');
        c.submit();
        expect(service.createJournalEntry).not.toHaveBeenCalled();
        c.form.get('accountingRule').setValue({ ...data.accountingRules[0] });
        expect(c.debits.length).toBe(0);
      });
    }
  });
}
