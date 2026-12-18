import { formErrorMessage } from 'app/core/http/request-error-message';
/** Angular Imports */
import { Injectable } from '@angular/core';
import { Resolve, ActivatedRouteSnapshot } from '@angular/router';

/** rxjs Imports */
import { Observable, EMPTY } from 'rxjs';
import { catchError } from 'rxjs/operators';
import { MatSnackBar } from '@angular/material/snack-bar';

/** Custom Services */
import { ReportsService } from '../reports.service';

/**
 * Reports data resolver.
 */
@Injectable()
export class RunReportResolver implements Resolve<Object> {

  /**
   * @param {ReportsService} reportsService Reports service.
   */
  constructor(private reportsService: ReportsService, private snackBar: MatSnackBar) {}

  /**
   * Returns the report parameters data.
   * @returns {Observable<any>}
   */
  resolve(route: ActivatedRouteSnapshot): Observable<any> {
    return this.reportsService.getReportParams(route.params['name']).pipe(catchError((error: any) => {
      this.snackBar.open(formErrorMessage(error, 'Reports / Load filters', 'GET'), 'Close', {duration: 8000});
      return EMPTY;
    }));
  }

}
