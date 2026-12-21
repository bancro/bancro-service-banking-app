import { ComponentFixture, TestBed, waitForAsync } from '@angular/core/testing';
import { ActivatedRoute, Router } from '@angular/router';
import { BehaviorSubject } from 'rxjs';
import { SharedModule } from '../../../shared/shared.module';
import { SettingsService } from '../../../settings/settings.service';
import { AuthenticationService } from '../../../core/authentication/authentication.service';
import { GeneralTabComponent } from './general-tab.component';

describe('Loan overview balances and lifecycle', () => {
  let fixture: ComponentFixture<GeneralTabComponent>;
  let details: any;
  let routeData: BehaviorSubject<any>;
  beforeEach(waitForAsync(() => {
    details = {
      currency: { code: 'NGN', name: 'Nigerian Naira' },
      status: { id: 300, value: 'Active', active: true },
      numberOfRepayments: 4,
      timeline: { expectedMaturityDate: [2027, 4, 3], actualDisbursementDate: [2026, 12, 3] },
      proposedPrincipal: 1500,
      approvedPrincipal: 1200,
      principal: 1200,
      loanOfficerName: 'QA Officer',
      loanPurposeName: 'Working capital',
      summary: {
        principalDisbursed: 1000,
        principalPaid: 100,
        principalOutstanding: 900,
        principalWrittenOff: 0,
        principalOverdue: 0,
        interestCharged: 50,
        interestPaid: 20,
        interestWaived: 5,
        interestWrittenOff: 0,
        interestOutstanding: 25,
        interestOverdue: 10,
        feeChargesCharged: 10,
        feeChargesPaid: 0,
        feeChargesWaived: 0,
        feeChargesWrittenOff: 0,
        feeChargesOutstanding: 10,
        feeChargesOverdue: 0,
        penaltyChargesCharged: 2,
        penaltyChargesPaid: 0,
        penaltyChargesWaived: 0,
        penaltyChargesWrittenOff: 0,
        penaltyChargesOutstanding: 2,
        penaltyChargesOverdue: 2,
        totalExpectedRepayment: 1062,
        totalRepayment: 120,
        totalWaived: 5,
        totalWrittenOff: 0,
        totalOutstanding: 937,
        totalOverdue: 12,
      },
    };
    routeData = new BehaviorSubject({ loanDetailsData: details });
    TestBed.configureTestingModule({
      declarations: [GeneralTabComponent],
      imports: [SharedModule],
      providers: [
        {
          provide: ActivatedRoute,
          useFactory: (router: Router) => ({
            ...router.routerState.root,
            parent: { data: routeData },
          }),
          deps: [Router],
        },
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
  function update() {
    routeData.next({ loanDetailsData: details });
    fixture.detectChanges();
  }
  it('shows the customer rate, period and calculation basis on the summary', () => {
    details.interestRatePerPeriod = 1.25;
    details.interestRateFrequencyType = { value: 'Per month' };
    details.annualInterestRate = 15;
    details.interestType = { value: 'Declining Balance' };
    details.interestCalculationPeriodType = { value: 'Daily' };
    update();
    expect(fixture.nativeElement.querySelector('.loan-interest-rate').textContent).toContain('1.25%');
    expect(fixture.nativeElement.querySelector('.loan-interest-rate').textContent).toContain('Per month');
    expect(fixture.nativeElement.querySelector('.loan-interest-basis').textContent).toContain('Declining Balance');
    expect(fixture.nativeElement.querySelector('.loan-interest-basis').textContent).toContain('Daily');
    expect(fixture.nativeElement.querySelector('.loan-annual-rate').textContent).toContain('15% per year');
    const topRate = fixture.nativeElement.querySelector('.performance-bar .overview-interest-rate').textContent;
    expect(topRate).toContain('1.25%');
    expect(topRate).toContain('Per month');
    expect(topRate).toContain('Declining Balance');
    expect(topRate).toContain('Daily');
  });
  it('shows zero-interest loans without treating zero as missing', () => {
    details.interestRatePerPeriod = 0;
    details.interestRateFrequencyType = { value: 'Per year' };
    update();
    expect(fixture.nativeElement.querySelector('.loan-interest-rate').textContent).toContain('0%');
    expect(fixture.nativeElement.querySelector('.loan-interest-rate').textContent).not.toContain('Not available');
    expect(fixture.nativeElement.querySelector('.overview-interest-rate').textContent).toContain('0%');
  });
  it('does not invent a rate or its period when either is absent', () => {
    expect(fixture.nativeElement.querySelector('.loan-interest-rate').textContent).toContain('Not available');
    expect(fixture.nativeElement.querySelector('.loan-annual-rate')).toBeNull();
    expect(fixture.nativeElement.querySelector('.overview-interest-rate').textContent).toContain('Not available');
    details.interestRatePerPeriod = 2;
    update();
    expect(fixture.nativeElement.querySelector('.loan-interest-rate').textContent).toContain('period not available');
  });
  it('renders actual currency balances, complete components, a total row and SVG icons', () => {
    const page: HTMLElement = fixture.nativeElement;
    const cards = page.querySelectorAll('.balance-card');
    expect(cards.length).toBe(4);
    expect(cards[0].textContent).toContain('₦1,062.00');
    expect(cards[1].textContent).toContain('₦120.00');
    expect(cards[2].textContent).toContain('₦937.00');
    expect(cards[3].textContent).toContain('₦12.00');
    expect(page.querySelectorAll('tbody tr').length).toBe(5);
    expect(page.querySelector('.total-row').textContent).toContain('₦937.00');
    expect(
      Array.from(page.querySelectorAll('mifosx-bancro-icon')).every((icon) => !!icon.querySelector('svg use')),
    ).toBe(true);
  });
  it('formats repayments as a count and shows expected and actual dates', () => {
    const text = fixture.nativeElement.querySelector('.performance-bar').textContent;
    expect(text).toContain('4');
    const icons = fixture.nativeElement.querySelectorAll('.performance-bar svg');
    expect(icons.length).toBe(4);
    icons.forEach((icon: SVGElement) => expect(icon.getBoundingClientRect().width).toBeGreaterThan(15));
    expect(text).not.toContain('4.00');
    expect(text).toContain('03 April 2027');
    expect(text).toContain('03 December 2026');
  });
  it('uses actual disbursed principal for a partially disbursed loan', () => {
    const row = Array.from(fixture.nativeElement.querySelectorAll('.details-grid > div')).find((element: HTMLElement) =>
      element.textContent.includes('Disbursed amount'),
    ) as HTMLElement;
    expect(row.textContent).toContain('₦1,000.00');
    expect(row.textContent).not.toContain('₦1,200.00');
  });
  it('keeps zero balances visible and missing values explicitly unavailable', () => {
    details.summary.totalOutstanding = 0;
    delete details.summary.totalOverdue;
    update();
    const cards = fixture.nativeElement.querySelectorAll('.balance-card');
    expect(cards[2].textContent).toContain('₦0.00');
    expect(cards[3].textContent).toContain('Not available');
    expect(cards[3].textContent).not.toContain('₦0.00');
  });
  it('adds credit adjustments in the correct position and resets after route changes', () => {
    details.transactions = [{ type: { code: 'loanTransactionType.chargeback' } }];
    details.summary.principalAdjustments = 75;
    update();
    const headers = fixture.nativeElement.querySelectorAll('thead th');
    expect(headers.length).toBe(8);
    expect(headers[2].textContent).toBe('Credit adjustments');
    expect(fixture.nativeElement.querySelector('tbody tr').children[2].textContent).toContain('₦75.00');
    expect(fixture.nativeElement.querySelector('.total-row').children[2].textContent).toContain('₦75.00');
    details.transactions = [];
    update();
    expect(fixture.nativeElement.querySelectorAll('thead th').length).toBe(7);
  });
  it('shows pending loans without invented repayment totals or approved and disbursed amounts', () => {
    details.summary = undefined;
    details.status = { id: 100, value: 'Submitted and pending approval', pendingApproval: true };
    details.timeline = {};
    update();
    const page: HTMLElement = fixture.nativeElement;
    expect(page.querySelector('.balance-grid')).toBeNull();
    expect(page.querySelector('.summary-notice').textContent).toContain('not available');
    expect(page.querySelector('.details-grid').textContent).not.toContain('Approved amount');
    expect(page.querySelector('.details-grid').textContent).not.toContain('Disbursed amount');
    expect(page.querySelector('.details-grid').textContent).toContain('₦1,500.00');
    expect(page.querySelector('.performance-bar').textContent).toContain('Not disbursed');
  });
  it('shows approved principal before disbursement without claiming it has been disbursed', () => {
    details.summary = undefined;
    details.status = { id: 200, value: 'Approved', waitingForDisbursal: true };
    details.timeline = {};
    update();
    const text = fixture.nativeElement.querySelector('.details-grid').textContent;
    expect(text).toContain('Approved amount');
    expect(text).toContain('₦1,200.00');
    expect(text).not.toContain('Disbursed amount');
  });
  it('does not display approval for rejected or withdrawn loans', () => {
    for (const status of [
      { id: 400, value: 'Withdrawn by applicant' },
      { id: 500, value: 'Rejected' },
    ]) {
      details.status = status;
      details.summary = undefined;
      details.timeline = {};
      update();
      expect(fixture.nativeElement.querySelector('.details-grid').textContent).not.toContain('Approved amount');
    }
  });
  it('preserves accessible table headings and keyboard access to horizontal scrolling', () => {
    const page: HTMLElement = fixture.nativeElement;
    expect(page.querySelector('caption').textContent).toContain('NGN');
    expect(page.querySelectorAll('tbody th[scope="row"]').length).toBe(5);
    expect(page.querySelector('.table-scroll').getAttribute('tabindex')).toBe('0');
  });
  it('releases route subscriptions when leaving the page', () => {
    fixture.destroy();
    expect(routeData.observers.length).toBe(0);
  });
});
