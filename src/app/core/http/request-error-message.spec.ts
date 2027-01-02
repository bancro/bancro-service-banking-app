import { HttpErrorResponse, HttpRequest } from '@angular/common/http';
import { throwError } from 'rxjs';
import { ErrorHandlerInterceptor } from './error-handler.interceptor';
import { requestErrorMessage } from './request-error-message';

describe('Contextual request errors', () => {
  it('gives sign-in guidance for unavailable authentication without transaction warnings', () => {
    for (const status of [0, 408, 502, 503]) {
      const text = requestErrorMessage(
        new HttpRequest('POST', 'https://bancro.io:8443/fineract-provider/api/v1/authentication?returnUrl=home', {}),
        new HttpErrorResponse({ status, error: { message: 'SQL Exception secret' } }),
      );
      expect(text).toContain('Sign in');
      expect(text).toContain('try signing in again');
      expect(text).not.toContain('transaction history');
      expect(text).not.toContain('SQL');
      expect(text).not.toContain('secret');
    }
  });
  it('never exposes an untranslated error code as correction text', () => {
    const text = requestErrorMessage(
      new HttpRequest('POST', '/clients/1?command=proposeTransfer', {}),
      new HttpErrorResponse({ status: 400, error: { defaultUserMessage: 'error.msg.cannot.transfer.client' } }),
    );
    expect(text).not.toContain('error.msg.');
    expect(text).toContain('Customers / Propose Transfer');
  });
  it('maps loan closure date errors to the date rather than the backend id field', () => {
    const text = requestErrorMessage(
      new HttpRequest('POST', '/loans/4/transactions?command=close', {}),
      new HttpErrorResponse({
        status: 403,
        error: {
          errors: [
            {
              parameterName: 'id',
              userMessageGlobalisationCode: 'error.msg.loan.close.loan.must.occur.on.or.after.latest.transaction.date',
            },
          ],
        },
      }),
    );
    expect(text).toContain('Loans / Close — Closed On');
    expect(text).toContain('after the latest transaction date');
    expect(text).not.toContain('Correct id');
  });
  it('names savings withdrawal and the amount correction', () => {
    const text = requestErrorMessage(
      new HttpRequest('POST', '/savingsaccounts/63/transactions?command=withdrawal', { amount: 9999999 }),
      new HttpErrorResponse({
        status: 403,
        error: { errors: [{ defaultUserMessage: 'Insufficient account balance.' }] },
      }),
    );
    expect(text).toContain('Savings / Withdrawal');
    expect(text).toContain('Transaction amount');
    expect(text).toContain('Reduce the amount');
  });
  it('explains rule-bound debit and credit selections', () => {
    expect(
      requestErrorMessage(
        new HttpRequest('POST', '/journalentries', { accountingRule: 7 }),
        new HttpErrorResponse({ status: 400, error: { errors: [{ defaultUserMessage: 'Invalid Credits.' }] } }),
      ),
    ).toContain('Accounting / Frequent postings — Accounting rule / Debit and credit accounts');
  });
  it('turns API field names into actionable labels', () => {
    const text = requestErrorMessage(
      new HttpRequest('POST', '/loans/1?command=approve', {}),
      new HttpErrorResponse({
        status: 400,
        error: {
          errors: [
            { parameterName: 'approvedOnDate', defaultUserMessage: 'The parameter `approvedOnDate` is mandatory.' },
          ],
        },
      }),
    );
    expect(text).toContain('Loans / Approve — Approval date');
    expect(text).not.toContain('approvedOnDate');
  });
  it('does not leak technical server details or recommend a blind money retry', () => {
    const text = requestErrorMessage(
      new HttpRequest('POST', '/accounttransfers', {}),
      new HttpErrorResponse({ status: 500, error: { message: 'SQL Exception secret' } }),
    );
    expect(text).toContain('outcome is unconfirmed');
    expect(text).not.toContain('SQL');
    expect(text).not.toContain('secret');
  });
  it('handles null and blob error bodies without throwing', () => {
    for (const error of [null, new Blob(['no file'])]) {
      expect(
        requestErrorMessage(
          new HttpRequest('GET', '/clients/2/documents/3/attachment'),
          new HttpErrorResponse({ status: 404, error }),
        ),
      ).toContain('Customers / Documents — Load');
    }
  });
  it('preserves the original error and submitted values for the owning form', () => {
    const alert = jasmine.createSpy('alert');
    const interceptor = new ErrorHandlerInterceptor({ alert } as any);
    const values = { amount: '9999999', note: 'Keep this note' };
    const failure = new HttpErrorResponse({ status: 403, error: { message: 'Insufficient account balance.' } });
    let received: any;
    interceptor
      .intercept(new HttpRequest('POST', '/savingsaccounts/63/transactions?command=withdrawal', values), {
        handle: () => throwError(failure),
      })
      .subscribe({ error: (e) => (received = e) });
    expect(received).toBe(failure);
    expect(values).toEqual({ amount: '9999999', note: 'Keep this note' });
    expect(alert.calls.mostRecent().args[0].message).toContain('Savings / Withdrawal');
  });
});
