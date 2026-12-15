import { Injectable } from '@angular/core';
import { HttpClient, HttpContext, HttpParams } from '@angular/common/http';
import { BANCRO_INLINE_ERRORS } from 'app/core/http/inline-error-context';

@Injectable({ providedIn: 'root' })
export class OnboardingDraftsService {
  continuation: { draftId: string; clientId: number };
  private readonly url = '/bancro/onboarding-drafts';
  constructor(private http: HttpClient) {}
  list(offset: number = 0) {
    return this.http.get<any>(this.url, {
      params: new HttpParams().set('offset', String(offset)).set('limit', '20'),
      context: new HttpContext().set(BANCRO_INLINE_ERRORS, true),
    });
  }
  get(id: string) {
    return this.http.get<any>(this.url + '/' + encodeURIComponent(id), {
      context: new HttpContext().set(BANCRO_INLINE_ERRORS, true),
    });
  }
  submissionStatus(id: string) {
    return this.http.get<any>(this.url + '/' + encodeURIComponent(id) + '/submission', {
      context: new HttpContext().set(BANCRO_INLINE_ERRORS, true),
    });
  }
  submit(id: string, revision: number, client: any) {
    return this.http.post<any>(
      this.url + '/' + encodeURIComponent(id) + '/submission',
      { revision, client },
      {
        context: new HttpContext().set(BANCRO_INLINE_ERRORS, true),
      },
    );
  }
  save(id: string, body: any) {
    return this.http.put<any>(this.url + '/' + encodeURIComponent(id), body, {
      context: new HttpContext().set(BANCRO_INLINE_ERRORS, true),
    });
  }
  discard(id: string, revision: number) {
    return this.http.delete<any>(this.url + '/' + encodeURIComponent(id), {
      params: new HttpParams().set('revision', String(revision)),
      context: new HttpContext().set(BANCRO_INLINE_ERRORS, true),
    });
  }
  rememberSection(id: string, section: string) {
    return this.http.post<any>(
      this.url + '/' + encodeURIComponent(id) + '/submission/section',
      { section },
      {
        context: new HttpContext().set(BANCRO_INLINE_ERRORS, true),
      },
    );
  }
}

/** Preserve calendar dates without UTC conversion or interpreting ordinary customer text as dates. */
export function draftState(value: any, restore: boolean = false): any {
  if (value instanceof Date) {
    if (!Number.isFinite(value.getTime())) {
      return null;
    }
    return { calendarDate: [value.getFullYear(), value.getMonth() + 1, value.getDate()] };
  }
  if (Array.isArray(value)) {
    return value.map((item) => draftState(item, restore));
  }
  if (value && typeof value === 'object') {
    if (restore && Object.keys(value).length === 1 && Array.isArray(value.calendarDate)) {
      const [year, month, day] = value.calendarDate;
      const date = new Date(year, month - 1, day);
      if (
        value.calendarDate.length !== 3 ||
        ![year, month, day].every(Number.isInteger) ||
        year < 1900 ||
        year > 2200 ||
        date.getFullYear() !== year ||
        date.getMonth() !== month - 1 ||
        date.getDate() !== day
      ) {
        throw new Error('Invalid saved calendar date');
      }
      return date;
    }
    return Object.keys(value).reduce((copy, key) => {
      if (['__proto__', 'prototype', 'constructor'].includes(key)) {
        throw new Error('Unsupported draft field');
      }
      copy[key] = draftState(value[key], restore);
      return copy;
    }, {} as any);
  }
  return value;
}
