import { ComponentFixture, TestBed, waitForAsync } from '@angular/core/testing';
import { ActivatedRoute, convertToParamMap } from '@angular/router';
import { HttpTestingController } from '@angular/common/http/testing';
import { AuthenticationService } from '../../../core/authentication/authentication.service';
import { SharedModule } from '../../../shared/shared.module';
import { DirectivesModule } from '../../../directives/directives.module';
import { ClientsService } from '../../clients.service';
import { KycPartiesComponent } from './kyc-parties.component';

describe('KYC design and form safeguards', () => {
  let fixture: ComponentFixture<KycPartiesComponent>;
  let http: HttpTestingController;
  let permissions: string[];

  beforeEach(waitForAsync(() => {
    permissions = ['ALL_FUNCTIONS'];
    TestBed.configureTestingModule({
      imports: [SharedModule, DirectivesModule],
      declarations: [KycPartiesComponent],
      providers: [
        {
          provide: ActivatedRoute,
          useValue: { parent: { snapshot: { paramMap: convertToParamMap({ clientId: '555' }) } } },
        },
        { provide: ClientsService, useValue: {} },
        { provide: AuthenticationService, useValue: { getCredentials: () => ({ permissions }) } },
      ],
      errorOnUnknownElements: true,
      errorOnUnknownProperties: true,
    }).compileComponents();
  }));

  async function render(): Promise<void> {
    fixture = TestBed.createComponent(KycPartiesComponent);
    http = TestBed.inject(HttpTestingController);
    fixture.detectChanges();
    http.expectOne('/bancro/kyc/555').flush({ parties: [], accounts: [], roles: { CORPORATE: ['PROMOTER'] } });
    await fixture.whenStable();
    fixture.detectChanges();
    await fixture.whenStable();
    fixture.detectChanges();
  }

  afterEach(() => http?.verify());

  it('keeps the icon and label in one row while the Link party control is disabled', async () => {
    await render();
    const button: HTMLButtonElement = fixture.nativeElement.querySelector('.kyc-primary');
    expect(button.disabled).toBe(true);
    expect(button.textContent).toContain('Link party');
    const icon = button.querySelector('svg').getBoundingClientRect();
    const label = button.querySelector('.kyc-button-content > span').getBoundingClientRect();
    expect(Math.abs(icon.top + icon.height / 2 - (label.top + label.height / 2))).toBeLessThan(3);
  });

  it('retains required-client validation and blocks duplicate submission while busy', async () => {
    await render();
    const button: HTMLButtonElement = fixture.nativeElement.querySelector('.kyc-primary');
    const client = { id: 551, displayName: 'Test party', accountNumber: '000551', officeName: 'Test office' };
    fixture.componentInstance.clientResults = [client];
    fixture.componentInstance.selectClient(client);
    fixture.detectChanges();
    await fixture.whenStable();
    fixture.detectChanges();
    expect(button.disabled).toBe(false);
    fixture.componentInstance.busy = true;
    fixture.detectChanges();
    expect(button.disabled).toBe(true);
    expect(button.textContent).toContain('Saving...');
  });

  it('does not expose the linking form to a read-only user', async () => {
    permissions = ['ALL_FUNCTIONS_READ'];
    await render();
    expect(fixture.nativeElement.querySelector('.kyc-link-form')).toBeNull();
    expect(fixture.nativeElement.querySelector('#parties-title').textContent).toContain('Linked parties');
  });

  const party = {
    linkId: 1,
    personId: 551,
    name: 'Synthetic director',
    scopeKey: 'CUSTOMER',
    accountType: 'CORPORATE',
    role: 'DIRECTOR',
    version: 3,
  };
  async function review() {
    await render();
    const c = fixture.componentInstance;
    c.model = { parties: [party], accounts: [], roles: { CORPORATE: ['DIRECTOR', 'SIGNATORY'] } };
    fixture.detectChanges();
    c.reviewChange(party);
    fixture.detectChanges();
    await fixture.whenStable();
    return c;
  }
  it('opens the real review popup and Cancel performs no mutation', async () => {
    const c = await review();
    expect(document.querySelector('#change-title').textContent).toContain('Manage party link');
    expect(document.querySelector('#relationship-reason')).not.toBeNull();
    c.cancelChange();
    http.expectNone((req) => req.method === 'POST');
  });
  it('requires a reason and another valid role before posting', async () => {
    const c = await review();
    await c.saveChange();
    c.changeReason = 'Reviewed correction';
    c.changeRole = 'EXECUTOR';
    await c.saveChange();
    http.expectNone((req) => req.method === 'POST');
    c.cancelChange();
  });
  it('submits the selected relationship version once and refreshes after success', async () => {
    const c = await review();
    c.changeReason = 'Reviewed correction';
    c.changeRole = 'SIGNATORY';
    const saving = c.saveChange();
    await c.saveChange();
    const request = http.expectOne('/bancro/kyc/555/1/changes');
    expect(request.request.body).toEqual({
      action: 'CHANGE_ROLE',
      expectedRole: 'DIRECTOR',
      expectedVersion: 3,
      role: 'SIGNATORY',
      reason: 'Reviewed correction',
    });
    expect(c.changeRef.disableClose).toBe(true);
    request.flush({ action: 'CHANGE_ROLE' });
    await new Promise((resolve) => setTimeout(resolve, 0));
    http
      .expectOne('/bancro/kyc/555')
      .flush({ parties: [{ ...party, role: 'SIGNATORY', version: 4 }], accounts: [], roles: {} });
    await saving;
    expect(c.success).toContain('retained');
    expect(c.busy).toBe(false);
  });
  it('retains entries on validation failure and locks uncertain outcomes against resubmission', async () => {
    const c = await review();
    c.changeReason = 'Reviewed correction';
    c.changeAction = 'REMOVE';
    const first = c.saveChange();
    http
      .expectOne('/bancro/kyc/555/1/changes')
      .flush({ message: 'Mandate requires review' }, { status: 400, statusText: 'Rejected' });
    await first;
    expect(c.changeError).toContain('Customers / KYC / Change relationship \u2014 Submit: Mandate requires review');
    expect(c.changeReason).toBe('Reviewed correction');
    const second = c.saveChange();
    http.expectOne('/bancro/kyc/555/1/changes').flush({}, { status: 500, statusText: 'Unknown' });
    await second;
    await c.saveChange();
    http.expectNone((req) => req.method === 'POST');
    expect(c.changeUncertain).toBe(true);
    c.cancelChange();
  });
  it('hides manage-link actions from read-only users', async () => {
    permissions = ['ALL_FUNCTIONS_READ'];
    await render();
    fixture.componentInstance.model.parties = [party];
    fixture.detectChanges();
    expect(
      fixture.nativeElement.querySelector('[aria-label="Review relationship change for Synthetic director"]'),
    ).toBeNull();
  });
  it('loads bounded history without altering any relationship', async () => {
    await render();
    const c = fixture.componentInstance;
    const loading = c.loadHistory(50);
    http
      .expectOne('/bancro/kyc/555/history?offset=50')
      .flush({ entries: [{ action: 'REMOVE', reason: 'Correction' }], hasMore: false });
    await loading;
    expect(c.historyOffset).toBe(50);
    expect(c.history.length).toBe(1);
    http.expectNone((req) => req.method === 'POST');
  });
});
