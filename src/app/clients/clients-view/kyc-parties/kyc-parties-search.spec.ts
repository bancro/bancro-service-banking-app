import {
  ComponentFixture,
  TestBed,
  fakeAsync,
  flush,
  flushMicrotasks,
  tick,
  waitForAsync,
} from '@angular/core/testing';
import { ActivatedRoute, convertToParamMap } from '@angular/router';
import { HttpTestingController } from '@angular/common/http/testing';
import { of, Subject, throwError } from 'rxjs';
import { AuthenticationService } from '../../../core/authentication/authentication.service';
import { SharedModule } from '../../../shared/shared.module';
import { ClientsService } from '../../clients.service';
import { KycPartiesComponent } from './kyc-parties.component';

describe('KYC party selection', () => {
  let fixture: ComponentFixture<KycPartiesComponent>;
  let http: HttpTestingController;
  let search: jasmine.Spy;
  const client = { id: 17, displayName: 'Ada Okafor', accountNumber: '000017', officeName: 'Lagos' };
  beforeEach(waitForAsync(() => {
    search = jasmine.createSpy('findAccountPartyClients').and.returnValue(of({ clients: [client], hasMore: false }));
    TestBed.configureTestingModule({
      imports: [SharedModule],
      declarations: [KycPartiesComponent],
      providers: [
        {
          provide: ActivatedRoute,
          useValue: { parent: { snapshot: { paramMap: convertToParamMap({ clientId: '555' }) } } },
        },
        { provide: ClientsService, useValue: { findAccountPartyClients: search } },
        { provide: AuthenticationService, useValue: { getCredentials: () => ({ permissions: ['ALL_FUNCTIONS'] }) } },
      ],
      errorOnUnknownElements: true,
      errorOnUnknownProperties: true,
    }).compileComponents();
  }));
  beforeEach(fakeAsync(() => {
    fixture = TestBed.createComponent(KycPartiesComponent);
    http = TestBed.inject(HttpTestingController);
    fixture.detectChanges();
    http
      .expectOne('/bancro/kyc/555')
      .flush({ parties: [], accounts: [], roles: { CORPORATE: ['PROMOTER'], JOINT: ['JOINT_HOLDER'] } });
    flushMicrotasks();
    fixture.detectChanges();
    flushMicrotasks();
  }));
  afterEach(() => http.verify());
  const type = (value: string) => {
    const input: HTMLInputElement = fixture.nativeElement.querySelector('#kyc-client');
    input.value = value;
    input.dispatchEvent(new Event('input'));
    fixture.detectChanges();
    return input;
  };
  it('requires selecting a match, displays identity and supports arrows and Enter without linking', fakeAsync(() => {
    const input = type('17');
    tick(249);
    expect(search).not.toHaveBeenCalled();
    tick(1);
    fixture.detectChanges();
    expect(fixture.nativeElement.querySelector('.kyc-primary').disabled).toBe(true);
    expect(fixture.nativeElement.querySelector('[role=option]').textContent).toContain('Ada Okafor');
    input.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowDown', bubbles: true }));
    fixture.detectChanges();
    expect(input.getAttribute('aria-activedescendant')).toBe('kyc-client-option-0');
    input.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', bubbles: true }));
    fixture.detectChanges();
    flushMicrotasks();
    expect(fixture.componentInstance.personId).toBe(17);
    expect(fixture.nativeElement.querySelector('.kyc-primary').disabled).toBe(false);
    expect(fixture.nativeElement.querySelector('.kyc-client-selection').textContent).toContain('000017');
    http.expectNone((request) => request.method === 'POST');
    flush();
  }));
  it('invalidates a selection immediately when the query changes', fakeAsync(() => {
    type('17');
    tick(250);
    fixture.detectChanges();
    fixture.nativeElement.querySelector('[role=option]').click();
    type('18');
    expect(fixture.componentInstance.personId).toBeUndefined();
    expect(fixture.nativeElement.querySelector('.kyc-primary').disabled).toBe(true);
    tick(250);
  }));
  it('cancels stale lookups immediately and cancels the final request on destruction', fakeAsync(() => {
    const first = new Subject<any>();
    const next = new Subject<any>();
    search.and.returnValues(first, next);
    type('17');
    tick(250);
    expect(first.observers.length).toBe(1);
    type('18');
    expect(first.observers.length).toBe(0);
    tick(250);
    expect(next.observers.length).toBe(1);
    fixture.destroy();
    expect(next.observers.length).toBe(0);
  }));
  it('shows distinct empty and retry states and recovers after an error', fakeAsync(() => {
    search.and.returnValue(of({ clients: [], hasMore: false }));
    type('missing');
    tick(250);
    fixture.detectChanges();
    expect(fixture.nativeElement.querySelector('#kyc-client-status').textContent).toContain('No accessible clients');
    search.and.returnValue(throwError(() => new Error('offline')));
    type('17');
    tick(250);
    fixture.detectChanges();
    expect(fixture.nativeElement.querySelector('#kyc-client-status').textContent).toContain('Unable to search');
    search.and.returnValue(of({ clients: [client], hasMore: false }));
    fixture.nativeElement.querySelector('.kyc-client-retry').click();
    tick(250);
    fixture.detectChanges();
    expect(fixture.nativeElement.querySelector('[role=option]')).not.toBeNull();
  }));
  it('sends the selected numeric ID with the unchanged joint role and scope only on Link', fakeAsync(() => {
    const component = fixture.componentInstance;
    component.accountType = 'JOINT';
    component.role = 'JOINT_HOLDER';
    component.accountId = 81;
    type('17');
    tick(250);
    fixture.detectChanges();
    fixture.nativeElement.querySelector('[role=option]').click();
    component.link();
    const request = http.expectOne('/bancro/kyc/555');
    expect(request.request.body).toEqual({ accountType: 'JOINT', role: 'JOINT_HOLDER', accountId: 81, personId: 17 });
    component.link();
    http.expectNone('/bancro/kyc/555');
    request.flush({});
    flushMicrotasks();
    http.expectOne('/bancro/kyc/555').flush({ parties: [], accounts: [], roles: {} });
    flushMicrotasks();
    expect(component.selectedClient).toBeUndefined();
    expect(component.success).toContain('successfully');
  }));
  it('does not submit a manually assigned ID without a selected client', () => {
    fixture.componentInstance.personId = 17;
    fixture.componentInstance.link();
    http.expectNone((request) => request.method === 'POST');
  });
  it('excludes the customer from party search results and blocks a forged self selection', fakeAsync(() => {
    const self = { ...client, id: 555 };
    search.and.returnValue(of({ clients: [self, client], hasMore: false }));
    type('555');
    tick(250);
    fixture.detectChanges();
    expect(fixture.componentInstance.clientResults.map((value) => value.id)).toEqual([17]);
    fixture.componentInstance.selectClient(self);
    expect(fixture.componentInstance.personId).toBeUndefined();
    fixture.componentInstance.selectedClient = self;
    fixture.componentInstance.personId = 555;
    fixture.componentInstance.link();
    http.expectNone((request) => request.method === 'POST');
  }));
  it('rejects company records for person-only roles without posting', () => {
    const component = fixture.componentInstance;
    component.selectedClient = { ...client, legalForm: 'Entity' };
    component.personId = client.id;
    for (const role of ['DIRECTOR', 'SIGNATORY', 'JOINT_HOLDER', 'GUARDIAN', 'MINOR']) {
      component.role = role;
      component.link();
      http.expectNone((request) => request.method === 'POST');
      expect(component.error).toBeTruthy();
    }
  });
  it('shows pending status and explains activation requirements before linking', fakeAsync(() => {
    search.and.returnValue(of({ clients: [{ ...client, status: 'Pending', legalForm: 'Person' }], hasMore: false }));
    type('17');
    tick(250);
    fixture.detectChanges();
    expect(fixture.nativeElement.querySelector('[role=option]').textContent).toContain('Pending');
    expect(fixture.nativeElement.textContent).toContain('become Active before customer activation');
  }));
});
