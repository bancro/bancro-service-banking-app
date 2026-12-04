import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';

export interface ActivityPage {
  totalFilteredRecords: number;
  pageItems: any[];
}

@Injectable({ providedIn: 'root' })
export class ActivityTrailService {
  private readonly base = '/bancro/activity';
  constructor(private http: HttpClient) {}

  summary(): Observable<any> { return this.http.get(`${this.base}/summary`); }

  search(filter: any = {}): Observable<any> {
    return this.http.get(this.base, { params: this.parameters(filter) });
  }

  searchPage(filter: any = {}, offset = 0, limit = 25): Observable<ActivityPage> {
    const params = this.parameters(filter).set('paged', 'true').set('offset', String(offset)).set('limit', String(limit));
    return this.http.get<ActivityPage>(this.base, { params });
  }

  private parameters(filter: any): HttpParams {
    let params = new HttpParams().set('limit', String(filter.limit || 150));
    ['category', 'action', 'entityType', 'entityId', 'transactionReference', 'username', 'status'].forEach(key => {
      if (filter[key]) { params = params.set(key, String(filter[key])); }
    });
    if (filter.userId) { params = params.set('userId', String(filter.userId)); }
    if (filter.mine === true) { params = params.set('mine', 'true'); }
    return params;
  }
}
