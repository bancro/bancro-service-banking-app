import { TestBed } from '@angular/core/testing';
import { HttpTestingController } from '@angular/common/http/testing';

import { FixedDepositsService } from './fixed-deposits.service';

describe('FixedDepositsService', () => {
  beforeEach(() => TestBed.configureTestingModule({}));

  it('should be created', () => {
    const service: FixedDepositsService = TestBed.inject(FixedDepositsService);
    expect(service).toBeTruthy();
  });
  it('requests the saved funding association without a literal plus prefix', () => {
    const service = TestBed.inject(FixedDepositsService);
    const http = TestBed.inject(HttpTestingController);
    let saved: any;
    service.getFixedDepositsAccountAndTemplate(68).subscribe((value) => (saved = value));
    const request = http.expectOne((req) => req.url === '/fixeddepositaccounts/68');
    expect(request.request.params.get('associations')).toBe('charges,linkedAccount');
    expect(request.request.params.get('template')).toBe('true');
    request.flush({ id: 68, linkedAccount: { id: 63 } });
    expect(saved.linkedAccount.id).toBe(63);
    http.verify();
  });
});
