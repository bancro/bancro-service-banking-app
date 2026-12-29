import { ComponentFixture, TestBed, waitForAsync } from '@angular/core/testing';
import { ActivatedRoute, Router } from '@angular/router';
import { EMPTY, of } from 'rxjs';
import { MatDialog } from '@angular/material/dialog';
import { SharedModule } from '../../shared/shared.module';
import { AuthenticationService } from '../../core/authentication/authentication.service';
import { SettingsService } from '../../settings/settings.service';
import { ClientsService } from '../clients.service';
import { ClientsViewComponent } from './clients-view.component';

describe('Client profile bar and grouped menus', () => {
  let fixture: ComponentFixture<ClientsViewComponent>;
  let permissions: string[];
  beforeEach(waitForAsync(() => {
    permissions = ['ALL_FUNCTIONS'];
    const data = {
      clientViewData: {
        id: 17,
        displayName: 'Ada Okafor',
        officeName: 'Lagos branch',
        accountNo: '000017',
        status: { value: 'Active', code: 'clientStatusType.active' },
        legalForm: { id: 1 },
        groups: [] as any[],
        activationDate: [2026, 1, 1],
      },
      clientDatatables: [] as any[],
      clientTemplateData: {},
    };
    TestBed.configureTestingModule({
      declarations: [ClientsViewComponent],
      imports: [SharedModule],
      providers: [
        {
          provide: ActivatedRoute,
          useFactory: (router: Router) => ({
            ...router.routerState.root,
            snapshot: router.routerState.root.snapshot,
            data: of(data),
          }),
          deps: [Router],
        },
        { provide: ClientsService, useValue: { getClientProfileImage: () => EMPTY } },
        { provide: AuthenticationService, useValue: { getCredentials: () => ({ permissions }) } },
        { provide: SettingsService, useValue: { dateFormat: 'dd MMMM yyyy' } },
      ],
      errorOnUnknownElements: true,
      errorOnUnknownProperties: true,
    }).compileComponents();
  }));
  beforeEach(() => {
    fixture = TestBed.createComponent(ClientsViewComponent);
    fixture.detectChanges();
  });
  const open = (name: string) => {
    const button: HTMLButtonElement = fixture.nativeElement.querySelector(
      'button[aria-controls="client-menu-' + name + '"]',
    );
    button.click();
    fixture.detectChanges();
    return button;
  };
  it('shows personal details read-only and enlarges an available photo', () => {
    Object.assign(fixture.componentInstance.clientViewData, {
      mobileNo: '08012345678',
      emailAddress: 'synthetic@example.invalid',
    });
    fixture.detectChanges();
    const card = fixture.nativeElement.querySelector('.personal-details-card');
    expect(card.textContent).toContain('synthetic@example.invalid');
    expect(card.querySelector('input')).toBeNull();
    const dialog = spyOn(TestBed.inject(MatDialog), 'open');
    fixture.componentInstance.clientImage = 'data:image/png;base64,c3ludGhldGlj';
    fixture.componentInstance.previewPhoto();
    expect(dialog).toHaveBeenCalled();
  });
  it('hides active-only commands for pending clients and permits undo while on hold', () => {
    fixture.componentInstance.clientViewData.status = { value: 'Pending' };
    open('actions');
    let menu = fixture.nativeElement.querySelector('#client-menu-actions');
    expect(menu.textContent).not.toContain('Add Charge');
    expect(menu.textContent).not.toContain('Create Collateral');
    fixture.componentInstance.clientViewData.status = { value: 'Transfer on hold' };
    fixture.detectChanges();
    menu = fixture.nativeElement.querySelector('#client-menu-actions');
    expect(menu.textContent).toContain('Undo Transfer');
  });
  it('shows customer identity in a top bar with three native section groups', () => {
    expect(fixture.nativeElement.querySelector('.client-profile-bar h1').textContent).toContain('Ada Okafor');
    expect(fixture.nativeElement.querySelector('.profile-facts').textContent).toContain('Lagos branch');
    expect(fixture.nativeElement.querySelectorAll('.section-menu-trigger').length).toBe(3);
    expect(fixture.nativeElement.querySelector('mat-card, mat-menu, [mat-tab-link]')).toBeNull();
  });
  it('opens one section at a time and restores trigger focus with Escape', () => {
    open('profile');
    expect(fixture.nativeElement.querySelectorAll('#client-menu-profile a').length).toBe(3);
    const trigger = open('evidence');
    expect(fixture.nativeElement.querySelector('#client-menu-profile')).toBeNull();
    expect(fixture.nativeElement.querySelectorAll('#client-menu-evidence a').length).toBe(3);
    document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
    fixture.detectChanges();
    expect(fixture.nativeElement.querySelector('.client-menu-panel')).toBeNull();
    expect(document.activeElement).toBe(trigger);
  });
  it('retains permission checks on document sections and account applications', () => {
    permissions = ['READ_DOCUMENT'];
    open('evidence');
    const panel = fixture.nativeElement.querySelector('#client-menu-evidence');
    expect(panel.textContent).toContain('Documents');
    expect(panel.textContent).not.toContain('Identities');
    open('actions');
    const actions = fixture.nativeElement.querySelector('#client-menu-actions');
    expect(actions.textContent).not.toContain('New Loan Account');
    expect(
      Array.from(actions.querySelectorAll('button')).some(
        (button: HTMLButtonElement) => button.textContent.trim() === 'Edit',
      ),
    ).toBe(false);
  });
  it('preserves action routing and closes the menu before opening an action', () => {
    const navigate = spyOn(TestBed.inject(Router), 'navigate').and.returnValue(Promise.resolve(true));
    open('actions');
    fixture.componentInstance.doAction('Client Screen Reports');
    fixture.detectChanges();
    expect(navigate).toHaveBeenCalledWith(['actions/Client Screen Reports'], jasmine.any(Object));
    expect(fixture.nativeElement.querySelector('#client-menu-actions')).toBeNull();
  });
  it('closes a dropdown when the user clicks outside it', () => {
    open('forms');
    document.body.click();
    fixture.detectChanges();
    expect(fixture.nativeElement.querySelector('#client-menu-forms')).toBeNull();
  });
  it('shows persisted corporate details and handles incomplete imports safely', () => {
    expect(fixture.nativeElement.querySelector('.corporate-card')).toBeNull();
    fixture.componentInstance.clientViewData = {
      ...fixture.componentInstance.clientViewData,
      legalForm: { id: 2 },
      clientNonPersonDetails: {
        constitution: { name: 'Company' },
        incorpNumber: 'RC-QA',
        remarks: 'Synthetic company',
      },
    };
    fixture.detectChanges();
    const card = fixture.nativeElement.querySelector('.corporate-card');
    expect(card.textContent).toContain('RC-QA');
    expect(card.textContent).toContain('Synthetic company');
    expect(card.textContent).toContain('Not provided');
    fixture.componentInstance.clientViewData.clientNonPersonDetails = null;
    fixture.detectChanges();
    expect(card.textContent).not.toContain('RC-QA');
    expect(card.textContent).toContain('Not recorded');
  });
});
