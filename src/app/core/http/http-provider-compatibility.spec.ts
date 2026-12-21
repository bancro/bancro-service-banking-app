import { TestBed } from '@angular/core/testing';
import { HttpClient } from '@angular/common/http';
import { provideHttpClientTesting, HttpTestingController } from '@angular/common/http/testing';
import { CoreModule } from '../core.module';
import { HttpService } from './http.service';
import { TranslateModule } from '@ngx-translate/core';
import { provideZoneChangeDetection } from '@angular/core';
import { SettingsService } from '../../settings/settings.service';

describe('Bancro HTTP provider compatibility', () => {
  it('retains the extended client and API prefix after Angular provider setup', () => {
    // This integration check must not inherit the isolated-fixture HTTP override in test.ts.
    TestBed.resetTestingModule();
    TestBed.configureTestingModule({
      imports: [CoreModule, TranslateModule.forRoot()],
      providers: [provideZoneChangeDetection(), provideHttpClientTesting(), {
        provide: SettingsService,
        useValue: { serverUrl: 'http://localhost/fineract-provider/api/v1', tenantIdentifier: 'synthetic' }
      }]
    });
    const client = TestBed.inject(HttpClient);
    expect(client instanceof HttpService).toBe(true);
    expect(typeof client.disableApiPrefix).toBe('function');
    client.get('/offices').subscribe();
    const http = TestBed.inject(HttpTestingController);
    http.expectOne('http://localhost/fineract-provider/api/v1/offices').flush([]);
    http.verify();
  });
});
