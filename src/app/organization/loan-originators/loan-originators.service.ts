import { HttpClient, HttpParams } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';

@Injectable({ providedIn: 'root' })
export class LoanOriginatorsService {
  constructor(private http: HttpClient) {}
  list(page: number, size: number, search: string, status: string): Observable<any> {
    const params = new HttpParams()
      .set('offset', String(page * size))
      .set('limit', String(size))
      .set('search', search.trim())
      .set('status', status);
    return this.http.get('/loan-originators', { params });
  }
  template(): Observable<any> {
    return this.http.get('/loan-originators/template');
  }
  save(id: number | null, data: any): Observable<any> {
    return id ? this.http.put(`/loan-originators/${id}`, data) : this.http.post('/loan-originators', data);
  }
  remove(id: number): Observable<any> {
    return this.http.delete(`/loan-originators/${id}`);
  }
  loan(id: number): Observable<any> {
    return this.http.get(`/loans/${id}`);
  }
  links(id: number): Observable<any> {
    return this.http.get(`/loans/${id}/originators`);
  }
  link(loanId: number, originatorId: number, attach: boolean): Observable<any> {
    const url = `/loans/${loanId}/originators/${originatorId}`;
    return attach ? this.http.post(url, {}) : this.http.delete(url);
  }
}
