import { TestBed } from '@angular/core/testing';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { ClientsService } from './clients.service';
import { provideHttpClient, withInterceptorsFromDi, withXhr } from '@angular/common/http';

describe('Customer photo and separate signature storage', () => {
  let service: ClientsService;
  let http: HttpTestingController;
  const file = new File(['test'], 'signature.png', { type: 'image/png' });
  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [],
      providers: [provideHttpClient(withXhr(), withInterceptorsFromDi()), provideHttpClientTesting()],
    });
    service = TestBed.inject(ClientsService);
    http = TestBed.inject(HttpTestingController);
  });
  afterEach(() => http.verify());
  it('keeps customer photos on the image endpoint', () => {
    service.uploadClientProfileImage('17', file).subscribe();
    const request = http.expectOne('/clients/17/images');
    expect(request.request.method).toBe('POST');
    expect(request.request.body.get('file')).toBe(file);
    request.flush({});
  });
  it('creates a signature document without changing the photo', () => {
    service.uploadClientSignatureImage('17', file).subscribe();
    http.expectOne('/clients/17/documents').flush([]);
    const request = http.expectOne('/clients/17/documents');
    expect(request.request.method).toBe('POST');
    expect(request.request.body.get('name')).toBe('clientSignature');
    expect(request.request.body.get('file')).toBe(file);
    request.flush({});
    http.expectNone('/clients/17/images');
  });
  it('updates the existing signature document without adding duplicates or touching other documents', () => {
    service.uploadClientSignatureImage('17', file).subscribe();
    http.expectOne('/clients/17/documents').flush([
      { id: 8, name: 'Identity' },
      { id: 9, name: 'clientSignature' },
    ]);
    const request = http.expectOne('/clients/17/documents/9');
    expect(request.request.method).toBe('PUT');
    request.flush({});
    http.expectNone('/clients/17/images');
  });
  it('does not upload anything if existing signature lookup is denied', () => {
    const failed = jasmine.createSpy();
    service.uploadClientSignatureImage('17', file).subscribe({ error: failed });
    http.expectOne('/clients/17/documents').flush({}, { status: 403, statusText: 'Forbidden' });
    expect(failed).toHaveBeenCalled();
    http.expectNone((request) => request.method !== 'GET');
  });
  it('uses the current tenant configuration and a blob response for signature viewing', () => {
    service.getClientSignatureImage('17', '9').subscribe();
    const request = http.expectOne('/clients/17/documents/9/attachment');
    expect(request.request.params.has('tenantIdentifier')).toBe(false);
    expect(request.request.responseType).toBe('blob');
    request.flush(new Blob());
  });
});
