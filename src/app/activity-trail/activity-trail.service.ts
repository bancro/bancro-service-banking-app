import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { map } from 'rxjs/operators';

/** MySQL LocalDateTime values arrive as arrays; MariaDB timestamps arrive as ISO strings. */
export function activityDate(value: any): Date | null {
  if (value == null || value === '') {
    return null;
  }
  if (Array.isArray(value)) {
    if (value.length < 3 || value.length > 7 || !value.every(Number.isInteger)) {
      return null;
    }
    const [year, month, day, hour = 0, minute = 0, second = 0] = value;
    if (year < 1 || year > 9999) {
      return null;
    }
    const localDate = new Date(0);
    localDate.setFullYear(year, month - 1, day);
    localDate.setHours(hour, minute, second, 0);
    return localDate.getFullYear() === year &&
      localDate.getMonth() === month - 1 &&
      localDate.getDate() === day &&
      localDate.getHours() === hour &&
      localDate.getMinutes() === minute &&
      localDate.getSeconds() === second
      ? localDate
      : null;
  }
  if (!(value instanceof Date) && typeof value !== 'string' && typeof value !== 'number') {
    return null;
  }
  const date = new Date(value);
  return Number.isFinite(date.getTime()) ? date : null;
}

function normalizeActivity(row: any): any {
  return { ...row, created_at: activityDate(row.created_at) };
}

export interface ActivityPage {
  totalFilteredRecords: number;
  pageItems: any[];
}

export interface ActivitySummary {
  total: number;
  failed: number;
  teller: number;
  payments: number;
}

@Injectable({ providedIn: 'root' })
export class ActivityTrailService {
  private readonly base = '/bancro/activity';
  constructor(private http: HttpClient) {}

  summary(filter: any = {}): Observable<ActivitySummary> {
    return this.http
      .get<ActivitySummary>(`${this.base}/summary`, { params: this.parameters(filter).set('filtered', 'true') })
      .pipe(
        map((result) => {
          if (
            !result ||
            (['total', 'failed', 'teller', 'payments'] as const).some(
              (key) => !Number.isSafeInteger(result[key]) || result[key] < 0,
            )
          ) {
            throw new Error('Activity totals could not be loaded. Please refresh to try again.');
          }
          return result;
        }),
      );
  }

  search(filter: any = {}): Observable<any> {
    return this.http
      .get<any[]>(this.base, { params: this.parameters(filter) })
      .pipe(map((rows) => rows.map(normalizeActivity)));
  }

  searchPage(filter: any = {}, offset: number = 0, limit: number = 25): Observable<ActivityPage> {
    const params = this.parameters(filter)
      .set('paged', 'true')
      .set('offset', String(offset))
      .set('limit', String(limit));
    return this.http
      .get<ActivityPage>(this.base, { params })
      .pipe(map((page) => ({ ...page, pageItems: page.pageItems.map(normalizeActivity) })));
  }

  private parameters(filter: any): HttpParams {
    let params = new HttpParams().set('limit', String(filter.limit || 150));
    ['category', 'action', 'entityType', 'entityId', 'transactionReference', 'username', 'status'].forEach((key) => {
      if (filter[key]) {
        params = params.set(key, String(filter[key]));
      }
    });
    if (filter.userId) {
      params = params.set('userId', String(filter.userId));
    }
    if (filter.mine === true) {
      params = params.set('mine', 'true');
    }
    return params;
  }
}
