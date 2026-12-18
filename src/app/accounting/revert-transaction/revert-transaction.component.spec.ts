import { RevertTransactionComponent } from './revert-transaction.component';
describe('Native reversal comments', () => {
  it('permits empty comments and limits input to 500 characters', () => {
    const c = new RevertTransactionComponent({} as any, { transactionId: 'TX1' });
    expect(c.comments.valid).toBe(true);
    c.comments.setValue('x'.repeat(500));
    expect(c.comments.valid).toBe(true);
    c.comments.setValue('x'.repeat(501));
    expect(c.comments.invalid).toBe(true);
  });
});
