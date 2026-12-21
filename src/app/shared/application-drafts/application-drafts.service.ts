import { Injectable } from '@angular/core';
import { HttpClient, HttpContext, HttpParams } from '@angular/common/http';
import { BANCRO_INLINE_ERRORS } from 'app/core/http/inline-error-context';

export interface ApplicationDraftScope {
  workflow: 'loan' | 'savings' | 'fixed-deposit' | 'recurring-deposit' | 'shares' | 'glim' | 'gsim';
  context: 'client' | 'group' | 'account' | 'product' | 'product-new';
  entityId: number;
}
@Injectable({ providedIn: 'root' })
export class ApplicationDraftsService {
  constructor(private http: HttpClient) {}
  private url(scope: ApplicationDraftScope) {
    if (
      !['loan', 'savings', 'fixed-deposit', 'recurring-deposit', 'shares', 'glim', 'gsim'].includes(scope.workflow) ||
      !['client', 'group', 'account', 'product', 'product-new'].includes(scope.context) ||
      !Number.isSafeInteger(scope.entityId) ||
      scope.entityId <= 0
    ) {
      throw new Error('Choose a valid customer or group before saving.');
    }
    return `/bancro/application-drafts/${scope.workflow}/${scope.context}/${scope.entityId}`;
  }
  private options() {
    return { context: new HttpContext().set(BANCRO_INLINE_ERRORS, true) };
  }
  list(scope: ApplicationDraftScope, offset: number = 0) {
    return this.http.get<any>(this.url(scope), {
      ...this.options(),
      params: new HttpParams().set('offset', offset).set('limit', 20),
    });
  }
  get(scope: ApplicationDraftScope, id: string) {
    return this.http.get<any>(this.url(scope) + '/' + encodeURIComponent(id), this.options());
  }
  save(scope: ApplicationDraftScope, id: string, body: any) {
    return this.http.put<any>(this.url(scope) + '/' + encodeURIComponent(id), body, this.options());
  }
  discard(scope: ApplicationDraftScope, id: string, revision: number) {
    return this.http.delete<any>(this.url(scope) + '/' + encodeURIComponent(id), {
      ...this.options(),
      params: new HttpParams().set('revision', revision),
    });
  }
}
