import { HttpContext, HttpErrorResponse, HttpRequest } from '@angular/common/http';
import { throwError } from 'rxjs';
import { ErrorHandlerInterceptor } from './error-handler.interceptor';
import { BANCRO_INLINE_ERRORS } from './inline-error-context';

describe('Contextual API errors at the shared interceptor', () => {
  let alert: any;
  let interceptor: ErrorHandlerInterceptor;
  beforeEach(() => {
    alert = { alert: jasmine.createSpy('alert') };
    interceptor = new ErrorHandlerInterceptor(alert);
  });
  it('names the withdrawal amount and preserves the original request and error for the form', () => {
    const body = { transactionAmount: 9999999, note: 'Synthetic retained note' };
    const request = new HttpRequest('POST', '/savingsaccounts/63/transactions?command=withdrawal', body);
    const error = new HttpErrorResponse({
      status: 400,
      error: { errors: [{ defaultUserMessage: 'Insufficient account balance.' }] },
    });
    let received: any;
    interceptor
      .intercept(request, { handle: () => throwError(error) })
      .subscribe({ error: (value) => (received = value) });
    expect(alert.alert.calls.mostRecent().args[0].message).toContain('Savings / Withdrawal — Transaction amount');
    expect(alert.alert.calls.mostRecent().args[0].message).toContain('Reduce the amount');
    expect(received).toBe(error);
    expect(request.body).toEqual(body);
  });
  it('leaves local form handlers in charge without a duplicate toast', () => {
    const request = new HttpRequest(
      'POST',
      '/journalentries',
      { accountingRule: 1 },
      { context: new HttpContext().set(BANCRO_INLINE_ERRORS, true) },
    );
    const error = new HttpErrorResponse({ status: 400, error: { message: 'Invalid Credits.' } });
    let received: any;
    interceptor
      .intercept(request, { handle: () => throwError(error) })
      .subscribe({ error: (value) => (received = value) });
    expect(alert.alert).not.toHaveBeenCalled();
    expect(received).toBe(error);
  });
  it('does not advise blind retry when a financial submission outcome is unknown', () => {
    const request = new HttpRequest('POST', '/accounttransfers', { amount: 100 });
    const error = new HttpErrorResponse({ status: 503, error: 'database internals' });
    interceptor.intercept(request, { handle: () => throwError(error) }).subscribe({ error: () => {} });
    const message = alert.alert.calls.mostRecent().args[0].message;
    expect(message).toContain('Fund transfers — Submit');
    expect(message).toContain('Check the record or transaction history');
    expect(message).not.toContain('database internals');
  });
});
