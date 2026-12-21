import { HttpClient, HttpParams } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable, of } from 'rxjs';
import { switchMap } from 'rxjs/operators';

@Injectable({
  providedIn: 'root',
})
export class ExternalAssetOwnerService {
  basePath = '/external-asset-owners';

  constructor(private http: HttpClient) {}

  /**
   * @param {string} loanId Loan Id
   * @param {string} command Command
   * @param {any} data Data
   * @returns {Observable<any>}
   */
  executeExternalAssetOwnerLoanCommand(loanId: string, data: any, command: string): Observable<any> {
    const httpParams = new HttpParams().set('command', command);
    return this.http.post(`${this.basePath}/transfers/loans/${loanId}`, data, { params: httpParams });
  }

  /**
   * @param {string} transferId Transfer Id
   * @param {string} command Command
   * @param {any} data Data
   * @returns {Observable<any>}
   */
  executeExternalAssetOwnerTransferCommand(transferId: string, data: any, command: string): Observable<any> {
    const httpParams = new HttpParams().set('command', command);
    return this.http.post(`${this.basePath}/transfers/${transferId}`, data, { params: httpParams });
  }

  /**
   * @param {string} loanId Loan Id
   * @returns {Observable<any>}
   */
  retrieveExternalAssetOwnerTransfers(loanId: string): Observable<any> {
    const httpParams = new HttpParams().set('loanId', loanId);
    // The backend sorts ascending and uses offset as a page index. Actions must use the latest page.
    return this.http.get<any>(`${this.basePath}/transfers`, { params: httpParams }).pipe(
      switchMap((page) => {
        const lastPage = Math.max(0, (page.totalPages || 1) - 1);
        return lastPage === 0
          ? of(page)
          : this.http.get(`${this.basePath}/transfers`, {
              params: httpParams.set('offset', String(lastPage)),
            });
      }),
    );
  }

  /**
   * @param {string} loanId Loan Id
   * @returns {Observable<any>}
   */
  retrieveExternalAssetOwnerActiveTransfer(loanId: string): Observable<any> {
    const httpParams = new HttpParams().set('loanId', loanId);
    return this.http.get(`${this.basePath}/transfers/active-transfer`, { params: httpParams });
  }

  /**
   * @param {string} transferId Transfer Id
   * @returns {Observable<any>}
   */
  retrieveExternalAssetOwnerTransferJournalEntries(transferId: string): Observable<any> {
    return this.http.get(`${this.basePath}/transfers/${transferId}/journal-entries`);
  }

  /**
   * @param {any} request Transfer Id
   * @returns {Observable<any>}
   */
  searchExternalAssetOwnerTransfer(request: any): Observable<any> {
    return this.http.post(`${this.basePath}/search`, request);
  }
}
