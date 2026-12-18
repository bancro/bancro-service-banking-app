import { Injectable } from '@angular/core';
import { HttpClient, HttpContext } from '@angular/common/http';
import { BANCRO_INLINE_ERRORS } from 'app/core/http/inline-error-context';

@Injectable({ providedIn: 'root' })
export class EmailRulesService {
  constructor(private http: HttpClient) {}
  private options() {
    return { context: new HttpContext().set(BANCRO_INLINE_ERRORS, true) };
  }
  list() {
    return this.http.get<any[]>('/email/campaign', this.options());
  }
  actions() {
    return this.http.get<any[]>('/email/campaign/template', this.options());
  }
  save(payload: any, id?: number) {
    return id
      ? this.http.put('/email/campaign/' + id, payload, this.options())
      : this.http.post('/email/campaign', payload, this.options());
  }
  changeState(id: number, command: string, date: string) {
    const payload = {
      locale: 'en',
      dateFormat: 'yyyy-MM-dd',
      [command === 'close' ? 'closureDate' : 'activationDate']: date,
    };
    return this.http.post('/email/campaign/' + id + '?command=' + command, payload, this.options());
  }
}
