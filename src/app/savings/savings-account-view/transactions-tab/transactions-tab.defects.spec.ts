import { of } from 'rxjs';
import { TransactionsTabComponent } from './transactions-tab.component';

describe('Savings transaction classification and transfer links', () => {
  let component: TransactionsTabComponent, router: any;
  beforeEach(() => {
    router = { navigate: jasmine.createSpy() };
    component = new TransactionsTabComponent(
      {
        parent: { parent: { data: of({ savingsAccountData: { status: { value: 'Active' }, transactions: [] } }) } },
        snapshot: {
          pathFromRoot: [{ paramMap: { get: (): string | null => null } }, { paramMap: { get: () => '567' } }],
        },
      } as any,
      router,
    );
  });
  it('classifies deposits and interest as credits, but never holds, releases, accruals or transfer lifecycle events', () => {
    expect(component.isCredit({ deposit: true })).toBe(true);
    expect(component.isCredit({ interestPosting: true })).toBe(true);
    for (const type of [{ amountHold: true }, { amountRelease: true }, { accrual: true }, { initiateTransfer: true }]) {
      expect(component.isCredit(type)).toBe(false);
      expect(component.isDebit(type)).toBe(false);
    }
    expect(component.isRestriction({ amountHold: true })).toBe(true);
    expect(component.isRestriction({ amountRelease: true })).toBe(true);
  });
  it('offers release review only for an unreversed, unreleased hold', () => {
    const hold = { transactionType: { amountHold: true }, reversed: false };
    expect(component.canRelease(hold)).toBe(true);
    expect(component.canRelease({ ...hold, releaseTransactionId: 45 })).toBe(false);
    expect(component.canRelease({ ...hold, reversed: true })).toBe(false);
  });
  it('opens a transfer using the registered absolute client route, without duplicated segments', () => {
    component.showTransactions({ id: 24352, transfer: { id: 93 } });
    expect(router.navigate).toHaveBeenCalledWith(['/clients', '567', 'standing-instructions', 'account-transfers', 93]);
  });
  it('reconciles posted row balances without subtracting held money or counting reversed entries', () => {
    const transactions = [
      { id: 68, date: [2026, 12, 17], amount: 1000, runningBalance: 91000, transactionType: { deposit: true } },
      { id: 65, date: [2026, 12, 17], amount: 10000, runningBalance: 87000, transactionType: { withdrawal: true } },
      { id: 63, date: [2026, 12, 17], amount: 100, transactionType: { amountRelease: true } },
      { id: 61, date: [2026, 12, 17], amount: 3100, transactionType: { amountHold: true } },
      { id: 60, date: [2026, 12, 17], amount: 100000, transactionType: { deposit: true } },
      { id: 59, date: [2026, 12, 16], amount: 5000, reversed: true, transactionType: { deposit: true } },
    ];
    const tested = new TransactionsTabComponent(
      {
        parent: {
          parent: {
            data: of({
              savingsAccountData: {
                status: { value: 'Active' },
                summary: { accountBalance: 91000 },
                transactions,
              },
            }),
          },
        },
      } as any,
      router,
    );
    expect(tested.transactionsData.find((t: any) => t.id === 65).ledgerBalance).toBe(90000);
    expect(tested.transactionsData.find((t: any) => t.id === 60).ledgerBalance).toBe(100000);
    expect(tested.transactionsData.find((t: any) => t.id === 59)).toBeUndefined();
    expect(transactions[1].runningBalance).toBe(87000);
  });
});
