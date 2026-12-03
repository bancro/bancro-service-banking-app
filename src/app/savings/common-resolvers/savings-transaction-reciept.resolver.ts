/** Angular Imports */
import { Injectable } from '@angular/core';
import { Resolve, ActivatedRouteSnapshot } from '@angular/router';

/** rxjs Imports */
import { Observable, of } from 'rxjs';

/** Custom Services */
import { ReportsService } from 'app/reports/reports.service';
import { SettingsService } from 'app/settings/settings.service';

/**
 * Savings Transaction Reciept resolver.
 */
@Injectable()
export class SavingsTransactionRecieptResolver implements Resolve<Object> {

  /**
   * @param {ReportsService} reportsService Reports service.
   * @param {SettingsService} settingsService Settings Service.
   */
  constructor(private reportsService: ReportsService,
              private settingsService: SettingsService) { }

  /**
   * Returns the Savings Transaction Reciept
   * @param {ActivatedRouteSnapshot} route Route Snapshot
   * @returns {Observable<any>}
   */
  resolve(route: ActivatedRouteSnapshot): Observable<any> {
    return of({
      report: {name: 'Savings Transaction Receipt'},
      formData: {R_transactionid: route.paramMap.get('id')}
    });
  }

}
