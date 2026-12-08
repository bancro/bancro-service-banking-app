import { HttpClient } from '@angular/common/http';
import { ComponentFixture, TestBed, fakeAsync, flushMicrotasks, tick } from '@angular/core/testing';
import { HttpTestingController } from '@angular/common/http/testing';
import { of, Subject } from 'rxjs';
import { SharedModule } from 'app/shared/shared.module';
import { AuthenticationService } from 'app/core/authentication/authentication.service';
import { ClientsService } from 'app/clients/clients.service';
import { JointMandateComponent } from './joint-mandate.component';

describe('JointMandateComponent', () => {
  let fixture: ComponentFixture<JointMandateComponent>;
  let component: JointMandateComponent;
  let http: HttpTestingController;
  let credentials: any;
  let clients: any;
  const base = '/bancro/joint-accounts/10';
  const model = () => ({
    id: 10,
    ownerId: 1,
    accountNo: 'JOINT-TEST',
    revision: 0,
    mandate: {
      account_id: 10,
      joint_name: 'Synthetic holders',
      primary_holder_id: 1,
      required_approvals: 2,
      frozen: false,
    },
    holders: [
      { holder_id: 1, user_id: 11, name: 'First holder', username: 'first' },
      { holder_id: 2, user_id: 12, name: 'Second holder', username: 'second' },
    ],
    documents: [{ id: 99, name: 'Signed instruction' }],
    proposals: [] as any[],
  });
  const proposal = () => ({
    id: 'proposal-test',
    account_id: 10,
    maker_id: 1,
    status: 'PENDING',
    created_at: 1,
    proposed: {
      jointName: 'New mandate',
      primaryHolderId: 1,
      requiredApprovals: 2,
      holders: [
        { clientId: 1, userId: 11 },
        { clientId: 2, userId: 12 },
      ],
      reason: 'Reviewed instructions',
      documentIds: [99],
    },
  });
  beforeEach(async () => {
    credentials = { userId: 4, permissions: ['ALL_FUNCTIONS'] };
    clients = {
      findAccountPartyClients: jasmine.createSpy('find').and.returnValue(of({ clients: [], hasMore: false })),
    };
    await TestBed.configureTestingModule({
      imports: [SharedModule],
      declarations: [JointMandateComponent],
      providers: [
        { provide: AuthenticationService, useValue: { getCredentials: () => credentials } },
        { provide: ClientsService, useValue: clients },
      ],
      errorOnUnknownElements: true,
      errorOnUnknownProperties: true,
    }).compileComponents();
    http = TestBed.inject(HttpTestingController);
    const transport = TestBed.inject(HttpClient);
    transport.skipErrorHandler = () => transport;
  });
  function start(value: any = model()): void {
    fixture = TestBed.createComponent(JointMandateComponent);
    component = fixture.componentInstance;
    component.accountId = 10;
    fixture.detectChanges();
    http.expectOne(base + '/setup').flush(value);
    flushMicrotasks();
    fixture.detectChanges();
    flushMicrotasks();
  }
  afterEach(() => {
    fixture?.destroy();
    http.verify();
  });
  it('preserves an unfinished draft while refreshing the same approved revision', fakeAsync(() => {
    start();
    component.jointName = 'Unsubmitted household';
    component.reason = 'New holder request';
    component.refresh();
    http.expectOne(base + '/setup').flush(model());
    flushMicrotasks();
    expect(component.jointName).toBe('Unsubmitted household');
    expect(component.reason).toBe('New holder request');
  }));
  it('replaces a stale draft when another checker advances the mandate revision', fakeAsync(() => {
    start();
    component.jointName = 'Stale draft';
    component.documentIds = [99];
    component.selectedUser = 11;
    const updated = model();
    updated.revision = 1;
    updated.mandate.joint_name = 'Independently approved name';
    updated.mandate.required_approvals = 1;
    updated.holders[1] = { holder_id: 3, user_id: 13, name: 'Replacement holder', username: 'replacement' };
    component.refresh();
    http.expectOne(base + '/setup').flush(updated);
    flushMicrotasks();
    expect(component.jointName).toBe('Independently approved name');
    expect(component.holders[1].clientId).toBe(3);
    expect(component.rule).toBe('ANY');
    expect(component.documentIds).toEqual([]);
    expect(component.selectedUser).toBeUndefined();
    expect(component.notice).toContain('draft has been reset');
  }));
  it('opens holder provisioning and document management separately so the draft is retained', fakeAsync(() => {
    start();
    component.selectedClient = { id: 3, displayName: 'New holder' } as any;
    component.logins = [];
    fixture.detectChanges();
    const links = Array.from(fixture.nativeElement.querySelectorAll('a')) as HTMLAnchorElement[];
    const access = links.find((link) => link.textContent.includes('create their self-service'));
    expect(access.target).toBe('_blank');
    expect(access.rel).toContain('noopener');
    expect(access.getAttribute('href')).toContain('/clients/3/actions/Create%20Self%20Service%20User');
    const documents = links.find((link) => link.textContent.includes('Manage supporting documents'));
    expect(documents.target).toBe('_blank');
  }));
  it('renders real account holders and requires supporting documents for a revision', fakeAsync(() => {
    start();
    expect(fixture.nativeElement.textContent).toContain('First holder');
    expect(component.valid).toBe(false);
    component.reason = 'New signed instructions';
    component.chooseDocument(99, true);
    expect(component.valid).toBe(true);
    component.chooseDocument(100, true);
    expect(component.documentIds).toEqual([99]);
  }));
  it('finds the account owner by ID and automatically displays the selected name and login', fakeAsync(() => {
    start();
    component.holders = [];
    const owner = { id: 1, displayName: 'First holder', accountNumber: '0001', officeName: 'Test office' };
    clients.findAccountPartyClients.and.returnValue(of({ clients: [owner], hasMore: false }));
    component.search('1');
    tick(250);
    component.select(owner);
    http
      .expectOne(base + '/holder-logins/1')
      .flush([{ clientId: 1, userId: 11, name: 'First holder', username: 'first' }]);
    flushMicrotasks();
    expect(component.query).toContain('First holder');
    expect(component.selectedUser).toBe(11);
    component.addHolder();
    expect(component.holders[0].clientId).toBe(1);
    expect(component.holders[0].name).toBe('First holder');
  }));
  it('cancels stale search results when the input changes', fakeAsync(() => {
    start();
    const slow = new Subject<any>();
    clients.findAccountPartyClients.and.returnValue(slow);
    component.search('old');
    tick(250);
    component.search('');
    slow.next({ clients: [{ id: 5 }], hasMore: false });
    expect(component.results).toEqual([]);
    expect(component.searchBusy).toBe(false);
  }));
  it('rejects duplicate holders and invalid approval counts', fakeAsync(() => {
    start();
    component.selectedClient = { id: 1 } as any;
    component.selectedUser = 11;
    component.logins = [{ clientId: 1, userId: 11 }];
    component.addHolder();
    expect(component.holders.length).toBe(2);
    expect(component.searchError).toContain('different');
    component.reason = 'Review mandate';
    component.documentIds = [99];
    component.rule = 'CUSTOM';
    component.required = 3;
    expect(component.valid).toBe(false);
    component.required = 1.5;
    expect(component.valid).toBe(false);
    component.required = 2;
    expect(component.valid).toBe(true);
  }));
  it('requires the current owner and a selected primary holder', fakeAsync(() => {
    start();
    component.reason = 'Review mandate';
    component.documentIds = [99];
    component.primaryHolderId = 9;
    expect(component.valid).toBe(false);
    component.primaryHolderId = 2;
    component.holders[0].clientId = 3;
    expect(component.valid).toBe(false);
  }));
  it('Cancel closes review without submitting or losing the draft', fakeAsync(() => {
    start();
    component.reason = 'Review mandate';
    component.documentIds = [99];
    component.open(component.reviewTemplate, 'propose');
    fixture.detectChanges();
    tick(500);
    fixture.detectChanges();
    expect(component.review).toBeTruthy();
    component.cancelReview();
    fixture.detectChanges();
    tick(500);
    fixture.detectChanges();
    expect(component.review).toBeNull();
    expect(component.reason).toBe('Review mandate');
    http.expectNone((candidate) => candidate.method === 'POST');
  }));
  it('submits the reviewed revision once and verifies pending status before success', fakeAsync(() => {
    start();
    component.reason = 'Review mandate';
    component.documentIds = [99];
    component.open(component.reviewTemplate, 'propose');
    fixture.detectChanges();
    tick(500);
    fixture.detectChanges();
    component.confirm();
    component.confirm();
    const request = http.expectOne(base + '/mandate-proposals');
    expect(request.request.body.expectedRevision).toBe(0);
    request.flush({ accountId: 10, id: 'proposal-test', status: 'PENDING' });
    flushMicrotasks();
    const next = model();
    next.proposals = [proposal()];
    http.expectOne(base + '/setup').flush(next);
    flushMicrotasks();
    fixture.detectChanges();
    tick(500);
    fixture.detectChanges();
    expect(component.pending).toBe(true);
    expect(component.notice).toContain('not yet changed');
  }));
  it('denies self approval and rechecks changed permissions before submitting', fakeAsync(() => {
    const next = model();
    next.proposals = [proposal()];
    start(next);
    credentials.userId = 1;
    expect(component.canDecide(next.proposals[0])).toBe(false);
    credentials.userId = 4;
    component.open(component.reviewTemplate, 'approve', component.model.proposals[0]);
    fixture.detectChanges();
    tick(500);
    fixture.detectChanges();
    component.reviewNote = 'Evidence reviewed';
    component.documentsReviewed = true;
    credentials.permissions = [];
    component.confirm();
    http.expectNone((candidate) => candidate.method === 'POST');
  }));
  it('requires review of supporting documents for approval and sends only the chosen decision', fakeAsync(() => {
    const next = model();
    next.proposals = [proposal()];
    start(next);
    component.open(component.reviewTemplate, 'approve', component.model.proposals[0]);
    fixture.detectChanges();
    tick(500);
    fixture.detectChanges();
    component.reviewNote = 'Evidence reviewed';
    component.confirm();
    http.expectNone((candidate) => candidate.method === 'POST');
    component.documentsReviewed = true;
    component.confirm();
    const request = http.expectOne(base + '/mandate-proposals/proposal-test/decision');
    expect(request.request.body.decision).toBe('APPROVED');
    request.flush({ accountId: 10, id: 'proposal-test', status: 'APPROVED' });
    flushMicrotasks();
    next.proposals[0].status = 'APPROVED';
    http.expectOne(base + '/setup').flush(next);
    flushMicrotasks();
    fixture.detectChanges();
    tick(500);
    fixture.detectChanges();
    expect(component.notice).toContain('approved');
  }));
  it('locks an unconfirmed outcome until status is successfully refreshed', fakeAsync(() => {
    start();
    component.reason = 'Review mandate';
    component.documentIds = [99];
    component.open(component.reviewTemplate, 'propose');
    fixture.detectChanges();
    tick(500);
    fixture.detectChanges();
    component.confirm();
    http.expectOne(base + '/mandate-proposals').flush('Unknown', { status: 500, statusText: 'Server Error' });
    flushMicrotasks();
    expect(component.uncertain).toBe(true);
    component.confirm();
    http.expectNone((candidate) => candidate.method === 'POST');
    component.cancelReview();
    fixture.detectChanges();
    tick(500);
    fixture.detectChanges();
    component.refresh();
    http.expectOne(base + '/setup').flush(model());
    flushMicrotasks();
    expect(component.uncertain).toBe(false);
  }));
  it('does not accept the wrong account or decision as a successful save', fakeAsync(() => {
    start();
    component.reason = 'Review mandate';
    component.documentIds = [99];
    component.open(component.reviewTemplate, 'propose');
    fixture.detectChanges();
    tick(500);
    fixture.detectChanges();
    component.confirm();
    http.expectOne(base + '/mandate-proposals').flush({ accountId: 99, id: 'wrong', status: 'PENDING' });
    flushMicrotasks();
    expect(component.uncertain).toBe(true);
    expect(component.notice).toBe('');
  }));
  it('freezes only after confirmation with a reason and displays the reviewed hold', fakeAsync(() => {
    start();
    component.open(component.reviewTemplate, 'freeze');
    fixture.detectChanges();
    tick(500);
    fixture.detectChanges();
    component.confirm();
    http.expectNone((candidate) => candidate.method === 'POST');
    component.reviewNote = 'Reported death awaiting review';
    component.confirm();
    http.expectOne(base + '/freeze').flush({ accountId: 10, frozen: true });
    flushMicrotasks();
    const next = model();
    next.mandate.frozen = true;
    http.expectOne(base + '/setup').flush(next);
    flushMicrotasks();
    fixture.detectChanges();
    tick(500);
    fixture.detectChanges();
    expect(component.notice).toContain('frozen');
  }));
});
