/** Angular Imports */
import { Injectable } from '@angular/core';
import { HttpClient, HttpContext, HttpParams } from '@angular/common/http';
import { BANCRO_INLINE_ERRORS } from '../core/http/inline-error-context';

/** rxjs Imports */
import { Observable } from 'rxjs';

/**
 * Home Service
 */
@Injectable({
  providedIn: 'root'
})
export class HomeService {

  /**
   * @param {HttpClient} http Http Client to send requests.
   */
  constructor(private http: HttpClient) { }

  /**
   * Returns a single-page client search response so the dashboard can use
   * the authoritative `totalElements` value as the total client count.
   *
   * @returns {Observable<any>}
   */
  getTotalClients(): Observable<any> {
    const request = {
      request: {
        text: ''
      },
      page: 0,
      size: 1
    };
    return this.http.post('/v2/clients/search', request);
  }

  /**
   * @param {number} officeId Office Id.
   * @returns {Observable<any>}
   */
  getCollectedAmount(officeId: number): Observable<any> {
    const httpParams = new HttpParams()
        .set('R_officeId', officeId.toString())
        .set('genericResultSet', 'false');
    return this.http.get('/runreports/Demand Vs Collection', { params: httpParams, context: new HttpContext().set(BANCRO_INLINE_ERRORS, true) });
  }

  /**
   * @param {number} officeId Office Id.
   * @returns {Observable<any>}
   */
  getDisbursedAmount(officeId: number): Observable<any> {
    const httpParams = new HttpParams()
        .set('R_officeId', officeId.toString())
        .set('genericResultSet', 'false');
    return this.http.get('/runreports/Disbursal Vs Awaitingdisbursal', { params: httpParams, context: new HttpContext().set(BANCRO_INLINE_ERRORS, true) });
  }

  /**
   * @param {number} officeId Office Id.
   * @returns {Observable<any>}
   */
  getClientTrendsByDay(officeId: number): Observable<any> {
    const httpParams = new HttpParams()
        .set('R_officeId', officeId.toString())
        .set('genericResultSet', 'false');
    return this.http.get('/runreports/ClientTrendsByDay', { params: httpParams, context: new HttpContext().set(BANCRO_INLINE_ERRORS, true) });
  }

  /**
   * @param {number} officeId Office Id.
   * @returns {Observable<any>}
   */
  getClientTrendsByWeek(officeId: number): Observable<any> {
    const httpParams = new HttpParams()
        .set('R_officeId', officeId.toString())
        .set('genericResultSet', 'false');
    return this.http.get('/runreports/ClientTrendsByWeek', { params: httpParams, context: new HttpContext().set(BANCRO_INLINE_ERRORS, true) });
  }

  /**
   * @param {number} officeId Office Id.
   * @returns {Observable<any>}
   */
  getClientTrendsByMonth(officeId: number): Observable<any> {
    const httpParams = new HttpParams()
        .set('R_officeId', officeId.toString())
        .set('genericResultSet', 'false');
    return this.http.get('/runreports/ClientTrendsByMonth', { params: httpParams, context: new HttpContext().set(BANCRO_INLINE_ERRORS, true) });
  }

  /**
   * @param {number} officeId Office Id.
   * @returns {Observable<any>}
   */
  getLoanTrendsByDay(officeId: number): Observable<any> {
    const httpParams = new HttpParams()
        .set('R_officeId', officeId.toString())
        .set('genericResultSet', 'false');
    return this.http.get('/runreports/LoanTrendsByDay', { params: httpParams, context: new HttpContext().set(BANCRO_INLINE_ERRORS, true) });
  }

  /**
   * @param {number} officeId Office Id.
   * @returns {Observable<any>}
   */
  getLoanTrendsByWeek(officeId: number): Observable<any> {
    const httpParams = new HttpParams()
        .set('R_officeId', officeId.toString())
        .set('genericResultSet', 'false');
    return this.http.get('/runreports/LoanTrendsByWeek', { params: httpParams, context: new HttpContext().set(BANCRO_INLINE_ERRORS, true) });
  }

  /**
   * @param {number} officeId Office Id.
   * @returns {Observable<any>}
   */
  getLoanTrendsByMonth(officeId: number): Observable<any> {
    const httpParams = new HttpParams()
        .set('R_officeId', officeId.toString())
        .set('genericResultSet', 'false');
    return this.http.get('/runreports/LoanTrendsByMonth', { params: httpParams, context: new HttpContext().set(BANCRO_INLINE_ERRORS, true) });
  }

}
