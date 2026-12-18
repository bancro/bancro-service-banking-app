import { Injectable } from '@angular/core';
import { HttpClient, HttpContext } from '@angular/common/http';
import { BANCRO_INLINE_ERRORS } from 'app/core/http/inline-error-context';
@Injectable({ providedIn: 'root' })
export class RepaymentFundingService {
  constructor(private http: HttpClient) {}
  account(id: number) {
    return this.http.get<any>('/savingsaccounts/' + id, { context: new HttpContext().set(BANCRO_INLINE_ERRORS, true) });
  }
  repay(data: any) {
    return this.http.post<any>('/accounttransfers', data, {
      context: new HttpContext().set(BANCRO_INLINE_ERRORS, true),
    });
  }
}
