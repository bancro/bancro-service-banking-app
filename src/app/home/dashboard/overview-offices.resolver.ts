import { Injectable } from '@angular/core';
import { HttpClient, HttpContext } from '@angular/common/http';
import { Resolve } from '@angular/router';
import { Observable, of } from 'rxjs';
import { catchError } from 'rxjs/operators';
import { AuthenticationService } from '../../core/authentication/authentication.service';
import { BANCRO_INLINE_ERRORS } from '../../core/http/inline-error-context';

/** Optional office filters must never prevent a permitted user from signing in. */
@Injectable()
export class OverviewOfficesResolver implements Resolve<any[]> {
  constructor(
    private http: HttpClient,
    private authentication: AuthenticationService,
  ) {}

  resolve(): Observable<any[]> {
    const credentials = this.authentication.getCredentials();
    const ownOffice = credentials?.officeId ? [{ id: credentials.officeId, name: credentials.officeName }] : [];
    const permissions = credentials?.permissions || [];
    if (
      !['ALL_FUNCTIONS', 'ALL_FUNCTIONS_READ', 'READ_OFFICE'].some((permission) => permissions.includes(permission))
    ) {
      return of(ownOffice);
    }
    return this.http
      .get<any[]>('/offices?orderBy=id', {
        context: new HttpContext().set(BANCRO_INLINE_ERRORS, true),
      })
      .pipe(catchError(() => of(ownOffice)));
  }
}
