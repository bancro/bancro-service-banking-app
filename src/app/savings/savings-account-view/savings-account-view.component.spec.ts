import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ActivatedRoute, Router } from '@angular/router';
import { of } from 'rxjs';
import { SharedModule } from '../../shared/shared.module';
import { AuthenticationService } from '../../core/authentication/authentication.service';
import { SettingsService } from '../../settings/settings.service';
import { SavingsAccountViewComponent } from './savings-account-view.component';

describe('Savings account workspace', () => {
  let fixture: ComponentFixture<SavingsAccountViewComponent>;
  let model: any;
  let permissions: string[];
  beforeEach(async () => {
    permissions = ['ALL_FUNCTIONS'];
    model = {
      id: 63,
      clientId: 1116,
      clientName: 'Synthetic savings customer',
      clientAccountNo: 'C1116',
      accountNo: 'S000063',
      savingsProductName: 'Everyday savings',
      currency: { code: 'NGN', name: 'Naira' },
      status: { value: 'Active', active: true },
      subStatus: {},
      timeline: { activatedOnDate: [2026, 12, 2] },
      summary: {
        accountBalance: 99000.6,
        availableBalance: 98000.6,
        totalDeposits: 102100.6,
        totalWithdrawals: 3100,
        interestNotPosted: 0,
        totalInterestEarned: 0,
      },
      nominalAnnualInterestRate: 0,
      interestCompoundingPeriodType: { value: 'Daily' },
      interestPostingPeriodType: { value: 'Monthly' },
      interestCalculationType: { value: 'Daily balance' },
      interestCalculationDaysInYearType: { value: '365 days' },
    };
    await TestBed.configureTestingModule({
      declarations: [SavingsAccountViewComponent],
      imports: [SharedModule],
      providers: [
        {
          provide: ActivatedRoute,
          useFactory: (router: Router) => ({
            ...router.routerState.root,
            data: of({ savingsAccountData: model, savingsDatatables: [] }),
          }),
          deps: [Router],
        },
        { provide: AuthenticationService, useValue: { getCredentials: () => ({ permissions }) } },
        { provide: SettingsService, useValue: { dateFormat: 'dd MMMM yyyy', language: { code: 'en' }, decimals: '2' } },
      ],
      errorOnUnknownElements: true,
      errorOnUnknownProperties: true,
    }).compileComponents();
  });
  function render() {
    fixture = TestBed.createComponent(SavingsAccountViewComponent);
    fixture.detectChanges();
  }
  it('shows the correct account identity and separate current/available balances', () => {
    render();
    const page = fixture.nativeElement;
    expect(page.querySelector('h1').textContent).toContain('Everyday savings');
    expect(page.querySelector('.account-facts').textContent).toContain('S000063');
    expect(page.querySelector('.account-facts').textContent).toContain('99,000.60');
    expect(page.querySelector('.account-facts').textContent).toContain('98,000.60');
  });
  it('uses consistent outline icons and icon-labelled section links', () => {
    render();
    const page: HTMLElement = fixture.nativeElement;
    expect(page.querySelector('img')).toBeNull();
    expect(page.querySelector('i.fa')).toBeNull();
    expect(page.querySelectorAll('.account-tabs a').length).toBe(6);
    expect(Array.from(page.querySelectorAll('.account-tabs a')).every((a) => !!a.querySelector('svg use'))).toBe(true);
    expect(page.querySelector('[aria-label="Savings account actions"]')).toBeTruthy();
  });
  it('retains interest, account and performance details', () => {
    render();
    const text = fixture.nativeElement.textContent;
    [
      'Account Summary',
      'Savings Details',
      'Performance History',
      'Total Withdrawals',
      '3,100.00',
      '102,100.60',
      'Daily',
      'Monthly',
    ].forEach((v) => expect(text).toContain(v));
  });
  it('preserves blocked account controls and clearly displays the restriction', () => {
    model.subStatus = { block: true, value: 'Blocked' };
    render();
    expect(fixture.nativeElement.querySelector('.status').textContent).toContain('Blocked');
    const actions = fixture.componentInstance.buttonConfig.singleButtons.map((b) => b.name);
    expect(actions).toContain('Unblock Account');
    expect(actions).not.toContain('Withdrawal');
  });
  it('renders pending applications without active account tabs', () => {
    model.status = { value: 'Submitted and pending approval', submittedAndPendingApproval: true };
    model.timeline = {};
    render();
    expect(fixture.nativeElement.querySelector('.account-tabs')).toBeNull();
    expect(fixture.nativeElement.textContent).toContain('Not Activated');
    expect(fixture.componentInstance.buttonConfig.singleButtons.map((b) => b.name)).toContain('Approve');
  });
  it('hides restricted section links from read-only users', () => {
    permissions = ['READ_SAVINGSACCOUNT'];
    render();
    const links = Array.from(fixture.nativeElement.querySelectorAll('.account-tabs a')).map(
      (a: HTMLElement) => a.textContent,
    );
    expect(links.join(' ')).not.toContain('Joint withdrawals');
    expect(links.join(' ')).not.toContain('Notes');
  });
  it('does not substitute current balance for an unavailable balance', () => {
    delete model.summary.availableBalance;
    render();
    expect(fixture.nativeElement.querySelectorAll('.balance')[1].textContent.trim()).toBe('—');
  });
});
