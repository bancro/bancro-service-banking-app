import { ComponentFixture, TestBed, waitForAsync } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { of, Subject, throwError } from 'rxjs';
import { SharedModule } from '../../../shared/shared.module';
import { AuthenticationService } from '../../../core/authentication/authentication.service';
import { ClientsService } from '../../clients.service';
import { SettingsService } from '../../../settings/settings.service';
import { MatDialog } from '@angular/material/dialog';
import { GeneralTabComponent } from './general-tab.component';

describe('Customer account actions and SVG icons', () => {
  let fixture: ComponentFixture<GeneralTabComponent>;
  let summary: jasmine.Spy;
  let dialog: any;
  const loan = {
    id: 21,
    accountNo: 'L000021',
    productName: 'Business loan',
    originalLoan: 1000,
    loanBalance: 900,
    amountPaid: 100,
    status: { code: 'loanStatusType.active', active: true },
    loanType: { value: 'Individual' },
  };
  beforeEach(waitForAsync(() => {
    dialog = { open: jasmine.createSpy().and.returnValue({ close: jasmine.createSpy() }) };
    summary = jasmine
      .createSpy('getClientSummary')
      .and.returnValue(
        of([{ loanCycle: 1, activeLoans: 1, lastLoanAmount: 1000, activeSavings: 1, totalSavings: 50 }]),
      );
    TestBed.configureTestingModule({
      declarations: [GeneralTabComponent],
      imports: [SharedModule],
      providers: [
        { provide: MatDialog, useValue: dialog },
        {
          provide: ActivatedRoute,
          useFactory: (router: Router) => ({
            ...router.routerState.root,
            parent: { snapshot: { params: { clientId: '17' } } },
            data: of({
              clientAccountsData: {
                loanAccounts: [loan],
                savingsAccounts: [
                  {
                    id: 31,
                    accountNo: 'S000031',
                    productName: 'Savings',
                    status: { code: 'savingsAccountStatusType.active', active: true },
                    depositType: { value: 'Savings' },
                  },
                ],
                shareAccounts: [],
              },
              clientChargesData: { pageItems: [{ id: 11, clientId: 17, name: 'Annual charge', amount: 20 }] },
              clientCollateralData: [],
              clientSummary: [{ loanCycle: 1, activeLoans: 1, activeSavings: 1, totalSavings: 50 }],
            }),
          }),
          deps: [Router],
        },
        { provide: ClientsService, useValue: { getClientSummary: summary } },
        { provide: SettingsService, useValue: { dateFormat: 'dd MMMM yyyy', language: { code: 'en' }, decimals: '2' } },
        { provide: AuthenticationService, useValue: { getCredentials: () => ({ permissions: ['ALL_FUNCTIONS'] }) } },
      ],
      errorOnUnknownElements: true,
      errorOnUnknownProperties: true,
    }).compileComponents();
  }));
  beforeEach(() => {
    fixture = TestBed.createComponent(GeneralTabComponent);
    fixture.detectChanges();
  });
  it('renders action, status and account-type icons as SVG without the legacy icon font', () => {
    const page: HTMLElement = fixture.nativeElement;
    expect(page.querySelector('i.fa')).toBeNull();
    const icons = Array.from(page.querySelectorAll('mifosx-bancro-icon'));
    expect(icons.length).toBeGreaterThan(5);
    expect(icons.every((icon) => !!icon.querySelector('svg use'))).toBe(true);
    expect(page.querySelector('use[href$="#i-id"]')).not.toBeNull();
    expect(page.querySelector('use[href$="#i-stop"]')).not.toBeNull();
  });
  it('retains labelled payment actions and their customer account destinations', () => {
    const page: HTMLElement = fixture.nativeElement;
    for (const label of ['Pay charge', 'Waive charge', 'Make Repayment']) {
      const button = page.querySelector('button[aria-label="' + label + '"]');
      expect(button).not.toBeNull();
      expect(button?.querySelector('svg')).not.toBeNull();
    }
    expect(page.textContent).toContain('L000021');
    expect(page.textContent).toContain('S000031');
  });
  it('uses labelled account types, currency-neutral repayment icons and icons on every visible button', () => {
    const page: HTMLElement = fixture.nativeElement;
    expect(page.querySelector('.account-type').textContent).toContain('Individual');
    expect(page.querySelector('button[aria-label="Make Repayment"] use[href$="#i-next"]')).not.toBeNull();
    expect(page.querySelector('[data-icon="dollar-sign"]')).toBeNull();
    expect(Array.from(page.querySelectorAll('button')).every((button) => !!button.querySelector('svg use'))).toBe(true);
  });
  it('opens all closed-account categories in dialogs while active account grids stay visible', () => {
    fixture.componentInstance.loanAccounts = [
      loan,
      { ...loan, id: 22, status: { code: 'loanStatusType.closed.obligations.met' } },
    ];
    for (const kind of ['loan', 'savings', 'fixed', 'recurring', 'shares'] as const) {
      fixture.componentInstance.openClosedAccounts(kind);
      const config = dialog.open.calls.mostRecent().args[1];
      expect(config.data.kind).toBe(kind);
      expect(config.data.clientId).toBe('17');
      expect(config.panelClass).toBe('bancro-records-dialog');
      if (kind === 'loan') {
        expect(config.data.records.map((row: any) => row.id)).toEqual([22]);
      }
    }
    fixture.detectChanges();
    expect(fixture.nativeElement.textContent).toContain('L000021');
    expect(fixture.nativeElement.textContent).not.toContain('View Active Accounts');
  });
  it('opens Charges Overview in a dialog without leaving the customer profile', () => {
    const buttons = Array.from(fixture.nativeElement.querySelectorAll('button')) as HTMLButtonElement[];
    buttons.find((button) => button.textContent.includes('Charges Overview')).click();
    expect(dialog.open.calls.mostRecent().args[1].data.kind).toBe('charges');
  });
  it('loads and renders actual summary values independently of the account tables', () => {
    expect(summary).toHaveBeenCalledWith('17');
    expect(fixture.nativeElement.querySelectorAll('.summary-metric').length).toBe(5);
    expect(fixture.nativeElement.querySelector('.summary-grid').textContent).toContain('1,000.00');
  });
  it('does not manufacture zero figures when loading fails and can retry', () => {
    summary.and.returnValue(throwError({ status: 500 }));
    fixture.componentInstance.loadSummary();
    fixture.detectChanges();
    expect(fixture.nativeElement.querySelector('.summary-grid')).toBeNull();
    expect(fixture.nativeElement.querySelector('.summary-error').textContent).toContain('Unable to load');
    summary.and.returnValue(
      of([{ loanCycle: 0, activeLoans: 0, lastLoanAmount: 0, activeSavings: 0, totalSavings: 0 }]),
    );
    fixture.nativeElement.querySelector('.summary-error button').click();
    fixture.detectChanges();
    expect(fixture.nativeElement.querySelectorAll('.summary-metric').length).toBe(5);
  });
  it('keeps account details available when summary permission is denied', () => {
    summary.and.returnValue(throwError({ status: 403 }));
    fixture.componentInstance.loadSummary();
    fixture.detectChanges();
    expect(fixture.nativeElement.querySelector('.summary-error').textContent).toContain('do not have access');
    expect(fixture.nativeElement.querySelector('.summary-error button')).toBeNull();
    expect(fixture.nativeElement.textContent).toContain('L000021');
  });
  it('cancels an outstanding summary request on destruction', () => {
    const pending = new Subject<any>();
    summary.and.returnValue(pending);
    fixture.componentInstance.loadSummary();
    expect(pending.observers.length).toBe(1);
    fixture.destroy();
    expect(pending.observers.length).toBe(0);
  });
  it('names each visible account action and prevents the row destination overriding it', () => {
    const router = TestBed.inject(Router);
    const navigate = spyOn(router, 'navigateByUrl').and.returnValue(Promise.resolve(true));
    const page: HTMLElement = fixture.nativeElement;
    const buttons = Array.from(page.querySelectorAll<HTMLButtonElement>('.account-action-button'));
    expect(buttons.length).toBeGreaterThan(3);
    expect(buttons.every((button) => !!button.getAttribute('aria-label'))).toBe(true);
    for (const action of ['Deposit', 'Withdrawal']) {
      navigate.calls.reset();
      page.querySelector<HTMLButtonElement>('button[aria-label="' + action + '"]').click();
      expect(navigate).toHaveBeenCalledTimes(1);
      expect(router.serializeUrl(navigate.calls.mostRecent().args[0] as any)).toContain(
        '/savings-accounts/31/actions/' + action,
      );
    }
  });
  it('keeps savings approval actions distinct from opening the parent account', () => {
    fixture.componentInstance.savingAccounts = [
      {
        id: 32,
        accountNo: 'S000032',
        productName: 'Savings',
        status: { code: 'savingsAccountStatusType.approved', active: false, submittedAndPendingApproval: false },
        depositType: { value: 'Savings' },
      },
    ];
    fixture.detectChanges();
    const router = TestBed.inject(Router);
    const navigate = spyOn(router, 'navigateByUrl').and.returnValue(Promise.resolve(true));
    for (const action of ['Undo Approval', 'Activate']) {
      navigate.calls.reset();
      fixture.nativeElement.querySelector('button[aria-label="' + action + '"]').click();
      expect(navigate).toHaveBeenCalledTimes(1);
      expect(decodeURIComponent(router.serializeUrl(navigate.calls.mostRecent().args[0] as any))).toContain(
        '/savings-accounts/32/actions/' + action,
      );
    }
  });
  it('enables collateral navigation only when a record exists and links to its ID', () => {
    const find = () =>
      Array.from(fixture.nativeElement.querySelectorAll('button')).find((el: any) =>
        el.textContent.includes('View Collaterals'),
      ) as HTMLButtonElement;
    expect(find().disabled).toBe(true);
    fixture.componentInstance.collaterals = [
      { collateralId: 91, name: 'Synthetic collateral', quantity: 1, total: 100 },
    ];
    fixture.detectChanges();
    expect(find().disabled).toBe(false);
    const link = fixture.debugElement
      .queryAll(By.directive(RouterLink))
      .find((node) => node.nativeElement === find())
      .injector.get(RouterLink);
    expect(TestBed.inject(Router).serializeUrl(link.urlTree)).toContain('/client-collateral/91');
    expect(fixture.nativeElement.textContent).toContain('Synthetic collateral');
  });
});
