import { ViewJournalEntryComponent } from './view-journal-entry.component';
describe('Native journal entry popup', () => {
  it('handles absent optional detail data', () => {
    const c = new ViewJournalEntryComponent({} as any, {});
    expect(c.existsPaymentDetails).toBe(false);
    expect(c.data.journalEntry).toEqual({});
  });
  it('retains supplied payment details and distinct account code', () => {
    const data = {
      journalEntry: {
        glAccountId: 7,
        glAccountCode: '1101',
        transactionDetails: { paymentDetails: { accountNumber: 'synthetic' } },
      },
    };
    const c = new ViewJournalEntryComponent({} as any, data);
    expect(c.existsPaymentDetails).toBe(true);
    expect(c.data.journalEntry.glAccountCode).toBe('1101');
  });
});
