import { Injectable } from '@angular/core';
import { HttpBackend, HttpClient, HttpHeaders } from '@angular/common/http';
import { Subject } from 'rxjs';
import { tap } from 'rxjs/operators';
import { SettingsService } from '../../settings/settings.service';
import { environment } from '../../../environments/environment';

/** A signatory's credentials never enter the staff session or browser storage. */
@Injectable()
export class JointSignatorySession {
  verified$ = new Subject<void>();
  private raw: HttpClient;
  private authorization = '';
  private username = '';
  private token = '';
  constructor(
    backend: HttpBackend,
    private settings: SettingsService,
  ) {
    this.raw = new HttpClient(backend);
  }
  getPendingUsername(): string {
    return this.username;
  }
  start(username: string, password: string) {
    this.clear();
    this.username = username;
    const bytes = new TextEncoder().encode(username + ':' + password);
    this.authorization = 'Basic ' + btoa(Array.from(bytes, (b) => String.fromCharCode(b)).join(''));
    return this.getMfaStatus();
  }
  clear() {
    this.authorization = '';
    this.username = '';
    this.token = '';
  }
  private headers(): HttpHeaders {
    let headers = new HttpHeaders({
      Authorization: this.authorization,
      'Fineract-Platform-TenantId': this.settings.tenantIdentifier || environment.fineractPlatformTenantId,
    });
    if (this.token) {
      headers = headers.set('Fineract-Platform-TFA-Token', this.token);
    }
    return headers;
  }
  get(path: string) {
    return this.raw.get<any>(this.settings.serverUrl + path, { headers: this.headers() });
  }
  post(path: string, body: any) {
    return this.raw.post<any>(this.settings.serverUrl + path, body, { headers: this.headers() });
  }
  getMfaStatus() {
    return this.get('/self/twofactor/status');
  }
  beginAuthenticatorSetup() {
    return this.post('/self/twofactor/setup', {});
  }
  validateOTP(code: string) {
    return this.post('/self/twofactor/validate', { token: code }).pipe(
      tap((response) => {
        this.token = response.token;
        if (this.token && !response.recoveryCodes?.length) {
          this.verified$.next();
        }
      }),
    );
  }
  completeMfaSetup(): boolean {
    if (!this.token) {
      return false;
    }
    this.verified$.next();
    return true;
  }
  download(path: string) {
    return this.raw.get(this.settings.serverUrl + path, { headers: this.headers(), responseType: 'blob' });
  }
}
