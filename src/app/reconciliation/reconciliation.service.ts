import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';

@Injectable({ providedIn: 'root' })
export class ReconciliationService {
  constructor(private http: HttpClient) {}

  summary(fromDate: string, toDate: string, rail: string = 'NIP'): Observable<any> {
    let params = new HttpParams().set('fromDate', fromDate).set('toDate', toDate);
    if (rail) {
      params = params.set('rail', rail);
    }
    return this.http.get('/bancro/reconciliation/summary', { params });
  }

  batches(status: string = '', rail: string = 'NIP'): Observable<any> {
    let params = new HttpParams().set('limit', '100');
    if (status) {
      params = params.set('status', status);
    }
    if (rail) {
      params = params.set('rail', rail);
    }
    return this.http.get('/bancro/reconciliation/batches', { params });
  }

  batch(id: string): Observable<any> {
    return this.http.get(`/bancro/reconciliation/batches/${id}`);
  }

  batchLinesPage(id: string, offset: number, limit: number): Observable<any> {
    const params = new HttpParams().set('offset', String(offset)).set('limit', String(limit));
    return this.http.get(`/bancro/reconciliation/batches/${id}/lines`, { params });
  }

  batchPage(fromDate: string, toDate: string, rail: string, offset: number, limit: number): Observable<any> {
    const params = this.pageParams(fromDate, toDate, rail, offset, limit);
    return this.http.get('/bancro/reconciliation/batches', { params });
  }

  exceptionPage(
    fromDate: string,
    toDate: string,
    rail: string,
    resolutionStatus: string,
    offset: number,
    limit: number,
  ): Observable<any> {
    const params = this.pageParams(fromDate, toDate, rail, offset, limit).set('resolutionStatus', resolutionStatus);
    return this.http.get('/bancro/reconciliation/exceptions', { params });
  }

  private pageParams(fromDate: string, toDate: string, rail: string, offset: number, limit: number): HttpParams {
    return new HttpParams()
      .set('paged', 'true')
      .set('fromDate', fromDate)
      .set('toDate', toDate)
      .set('rail', rail)
      .set('offset', String(offset))
      .set('limit', String(limit));
  }

  createBatch(payload: any): Observable<any> {
    return this.http.post('/bancro/reconciliation/batches', payload);
  }

  generateSimulatorBatch(settlementDate: string, scenario: string = 'NORMAL', rail: string = 'NIP'): Observable<any> {
    return this.http.post(
      '/bancro/reconciliation/batches/simulator',
      {},
      {
        params: new HttpParams().set('settlementDate', settlementDate).set('scenario', scenario).set('rail', rail),
      },
    );
  }

  reconcile(id: string): Observable<any> {
    return this.http.post(`/bancro/reconciliation/batches/${id}/reconcile`, {});
  }

  exceptions(batchId: string = '', resolutionStatus: string = 'OPEN'): Observable<any> {
    let params = new HttpParams().set('limit', '250');
    if (batchId) {
      params = params.set('batchId', batchId);
    }
    if (resolutionStatus) {
      params = params.set('resolutionStatus', resolutionStatus);
    }
    return this.http.get('/bancro/reconciliation/exceptions', { params });
  }

  resolveException(itemId: string, action: 'RESOLVE' | 'REOPEN', note?: string): Observable<any> {
    return this.http.post(`/bancro/reconciliation/exceptions/${itemId}/resolution`, { action, note });
  }
}
