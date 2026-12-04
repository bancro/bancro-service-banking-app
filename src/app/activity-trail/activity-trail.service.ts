import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { map } from 'rxjs/operators';

/** MySQL LocalDateTime values arrive as arrays; MariaDB timestamps arrive as ISO strings. */
export function activityDate(value: any): Date | null {
  if (value == null || value === '') { return null; }
  if (Array.isArray(value)) {
    if (value.length < 3 || value.length > 7 || !value.every(Number.isInteger)) { return null; }
    const [year, month, day, hour = 0, minute = 0, second = 0] = value;
    if (year < 1 || year > 9999) { return null; }
    const date = new Date(0);
    date.setFullYear(year, month - 1, day);
    date.setHours(hour, minute, second, 0);
    return date.getFullYear() === year && date.getMonth() === month - 1 && date.getDate() === day
      && date.getHours() === hour && date.getMinutes() === minute && date.getSeconds() === second ? date : null;
  }
  if (!(value instanceof Date) && typeof value !== 'string' && typeof value !== 'number') { return null; }
  const date = new Date(value);
  return Number.isFinite(date.getTime()) ? date : null;
}

function normalizeActivity(row: any): any { return { ...row, created_at: activityDate(row.created_at) }; }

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
    return this.http.get<any[]>(this.base, { params: this.parameters(filter) })
      .pipe(map(rows => rows.map(normalizeActivity)));
  }

  searchPage(filter: any = {}, offset = 0, limit = 25): Observable<ActivityPage> {
    const params = this.parameters(filter).set('paged', 'true').set('offset', String(offset)).set('limit', String(limit));
    return this.http.get<ActivityPage>(this.base, { params })
      .pipe(map(page => ({ ...page, pageItems: page.pageItems.map(normalizeActivity) })));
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
