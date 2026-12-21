import { Injectable } from '@angular/core';
import { HttpClient, HttpContext, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { BANCRO_INLINE_ERRORS } from '../../core/http/inline-error-context';

export interface LookupAccount {
  id: number;
  accountNo: string;
  clientId?: number;
  clientNumber?: string;
  clientName: string;
  productName: string;
  accountType: string;
  officeName: string;
  currencyCode: string;
  accountBalance: number;
  active: boolean;
  statusLabel: string;
}
export interface AccountSearchPage {
  pageItems: LookupAccount[];
  totalFilteredRecords: number;
}

@Injectable({ providedIn: 'root' })
export class AccountLookupService {
  constructor(private http: HttpClient) {}
  search(
    query: string,
    offset: number,
    teller: boolean,
    referenceOnly: boolean = false,
  ): Observable<AccountSearchPage> {
    return this.http.get<AccountSearchPage>(
      referenceOnly
        ? '/bancro/accounts/references'
        : teller
        ? '/bancro/teller/accounts/search'
        : '/bancro/accounts/search',
      {
        params: new HttpParams().set('query', query).set('offset', offset.toString()).set('limit', '5'),
        context: new HttpContext().set(BANCRO_INLINE_ERRORS, true),
      },
    );
  }
}
