import { HttpContext, HttpErrorResponse, HttpHandler, HttpRequest } from '@angular/common/http';
import { throwError } from 'rxjs';
import { AlertService } from '../alert/alert.service';
import { ErrorHandlerInterceptor } from './error-handler.interceptor';
import { BANCRO_INLINE_ERRORS } from './inline-error-context';

describe('Dashboard inline error handling', () => {
  it('returns a widget-managed error without also opening a global alert', () => {
    const alert = jasmine.createSpy('alert');
    const interceptor = new ErrorHandlerInterceptor({ alert } as unknown as AlertService);
    const failure = new HttpErrorResponse({ status: 404, error: { message: 'Missing report metadata' } });
    const handler = { handle: () => throwError(failure) } as HttpHandler;
    const request = new HttpRequest('GET', '/runreports/ClientTrendsByDay', {
      context: new HttpContext().set(BANCRO_INLINE_ERRORS, true),
    });
    let received: any;
    interceptor.intercept(request, handler).subscribe({ error: (e) => (received = e) });
    expect(received).toBe(failure);
    expect(alert).not.toHaveBeenCalled();
  });

  it('retains authentication alerts even when a widget handles other request failures', () => {
    const alert = jasmine.createSpy('alert');
    const interceptor = new ErrorHandlerInterceptor({ alert } as unknown as AlertService);
    const handler = { handle: () => throwError(new HttpErrorResponse({ status: 401, error: {} })) } as HttpHandler;
    const request = new HttpRequest('GET', '/runreports/ClientTrendsByDay', {
      context: new HttpContext().set(BANCRO_INLINE_ERRORS, true),
    });
    interceptor.intercept(request, handler).subscribe({ error: () => {} });
    expect(alert).toHaveBeenCalledWith(jasmine.objectContaining({ type: 'Authentication Error' }));
  });
});
