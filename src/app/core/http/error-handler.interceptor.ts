/** Angular Imports */
import { Injectable } from '@angular/core';
import { HttpEvent, HttpInterceptor, HttpHandler, HttpRequest, HttpErrorResponse } from '@angular/common/http';

/** rxjs Imports */
import { Observable } from 'rxjs';
import { catchError } from 'rxjs/operators';

/** Environment Configuration */
import { environment } from 'environments/environment';

/** Custom Services */
import { AlertService } from '../alert/alert.service';
import { BANCRO_INLINE_ERRORS } from './inline-error-context';
import { requestErrorMessage } from './request-error-message';

/**
 * Http Request interceptor to add a default error handler to requests.
 */
@Injectable()
export class ErrorHandlerInterceptor implements HttpInterceptor {
  /**
   * @param {AlertService} alertService Alert Service.
   */
  constructor(private alertService: AlertService) {}

  /**
   * Intercepts a Http request and adds a default error handler.
   */
  intercept(request: HttpRequest<any>, next: HttpHandler): Observable<HttpEvent<any>> {
    return next.handle(request).pipe(
      catchError((error) => {
        const authenticationError = error.status === 401 || (environment.oauth.enabled && error.status === 400);
        if (request.context.get(BANCRO_INLINE_ERRORS) && !authenticationError) {
          throw error;
        }
        return this.handleError(request, error);
      }),
    );
  }

  /**
   * Error handler.
   */
  private handleError(request: HttpRequest<any>, response: HttpErrorResponse): Observable<HttpEvent<any>> {
    const status = response.status;
    const rawMessage = response.error?.errors?.[0]?.defaultUserMessage || response.error?.message;

    // A 409 from the teller-session endpoint is an expected operational state
    // (for example, no active cashier assignment yet). The workstation renders
    // a friendly setup message, so do not also raise a global technical snackbar.
    if (status === 409 && response.url?.includes('/bancro/teller/session')) {
      throw response;
    }

    if (status === 401 || (environment.oauth.enabled && status === 400)) {
      this.alertService.alert({ type: 'Authentication Error', message: 'Invalid User Details. Please try again!' });
    } else if (status === 403 && rawMessage === 'The provided one time token is invalid') {
      this.alertService.alert({ type: 'Invalid Token', message: 'Invalid Token. Please try again!' });
    } else {
      this.alertService.alert({ type: 'Action needs attention', message: requestErrorMessage(request, response) });
    }

    throw response;
  }
}
