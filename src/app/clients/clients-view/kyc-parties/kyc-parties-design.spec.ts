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
});
