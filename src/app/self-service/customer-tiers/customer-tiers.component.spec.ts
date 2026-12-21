import { CustomerTiersComponent } from './customer-tiers.component';
import { of, Subject, throwError } from 'rxjs';
import { TestBed } from '@angular/core/testing';
import { NO_ERRORS_SCHEMA } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { HttpClient } from '@angular/common/http';
import { AuthenticationService } from 'app/core/authentication/authentication.service';
describe('Customer tier reviews', () => {
  let http: any, auth: any, c: CustomerTiersComponent;
  const row = { id: 'review', state: 'PENDING', tier: 1, maker_id: 1, reason: 'Verified synthetic bank evidence' };
  beforeEach(() => {
    http = jasmine.createSpyObj('HttpClient', ['get', 'post']);
    http.get.and.callFake((url: string) =>
      of(
        url.includes('nigeria-tier-policies')
          ? { pageItems: [{ id: 'policy', state: 'APPROVED' }] }
          : { revision: 0, enforcementEnabled: false, reviews: [] },
      ),
    );
    auth = { getCredentials: () => ({ userId: 2, permissions: ['ALL_FUNCTIONS'] }) };
    c = new CustomerTiersComponent(http, auth);
  });
  afterEach(() => c.ngOnDestroy());
  function form() {
    c.select({ id: 17, displayName: 'Synthetic customer', accountNo: 'LOCAL-17' });
    Object.assign(c, { tier: 1, policyId: 'policy', bvnReference: 'BANK-REVIEW-01', reason: 'Verified evidence' });
  }
  it('requires customer and configuration read access', () => {
    auth.getCredentials = () => ({ permissions: ['READ_CLIENT'] });
    c.query = 'Test';
    c.search();
    expect(http.get).not.toHaveBeenCalled();
  });
  it('needs both evidence references for higher tiers', () => {
    form();
    expect(c.canPropose).toBe(true);
    c.tier = 2;
    expect(c.canPropose).toBe(false);
    c.ninReference = 'BANK-NIN-01';
    expect(c.canPropose).toBe(true);
  });
  it('uses server revision and sends only review fields', () => {
    form();
    http.post.and.returnValue(of({}));
    c.propose();
    expect(http.post.calls.mostRecent().args[1]).toEqual({
      clientId: 17,
      tier: 1,
      policyId: 'policy',
      baseRevision: 0,
      bvnEvidenceReference: 'BANK-REVIEW-01',
      ninEvidenceReference: '',
      reason: 'Verified evidence',
    });
  });
  it('does not duplicate an undecided review', () => {
    form();
    c.record.reviews = [row];
    c.propose();
    expect(http.post).not.toHaveBeenCalled();
  });
  it('maker cannot approve own review even with all functions', () => {
    form();
    c.review(row);
    c.decisionReason = 'Checked';
    auth.getCredentials = () => ({ userId: 1, permissions: ['ALL_FUNCTIONS'] });
    c.decide('approve');
    expect(http.post).not.toHaveBeenCalled();
  });
  it('requires an independently identified checker', () => {
    form();
    c.review(row);
    c.decisionReason = 'Checked';
    auth.getCredentials = () => ({ permissions: ['ALL_FUNCTIONS'] });
    expect(c.canDecide).toBe(false);
  });
  it('preserves inputs after uncertain response and blocks retries', () => {
    form();
    http.post.and.returnValue(throwError(() => new Error('timeout')));
    c.propose();
    c.propose();
    expect(http.post).toHaveBeenCalledTimes(1);
    expect(c.bvnReference).toBe('BANK-REVIEW-01');
    expect(c.reloadRequired).toBe(true);
    c.load();
    expect(c.reloadRequired).toBe(false);
  });
  it('prevents double submission while saving', () => {
    form();
    http.post.and.returnValue(new Subject());
    c.propose();
    c.propose();
    expect(http.post).toHaveBeenCalledTimes(1);
  });
  it('ignores stale customer responses', () => {
    const first = new Subject<any>();
    http.get.and.callFake((url: string) =>
      url.endsWith('/17') ? first : of(url.includes('policies') ? { pageItems: [] } : { revision: 9, reviews: [] }),
    );
    c.select({ id: 17 });
    c.select({ id: 18 });
    first.next({ revision: 1, reviews: [] });
    first.complete();
    expect(c.customer.id).toBe(18);
    expect(c.record.revision).toBe(9);
  });
  it('renders the real review form and clear enforcement state', async () => {
    await TestBed.configureTestingModule({
      imports: [FormsModule, CommonModule],
      declarations: [CustomerTiersComponent],
      providers: [
        { provide: HttpClient, useValue: http },
        { provide: AuthenticationService, useValue: auth },
      ],
      schemas: [NO_ERRORS_SCHEMA],
    }).compileComponents();
    const view = TestBed.createComponent(CustomerTiersComponent);
    view.componentInstance.select({ id: 17, displayName: 'Synthetic customer' });
    view.detectChanges();
    expect(view.nativeElement.textContent).toContain('Tier enforcement is off');
    expect(view.nativeElement.querySelectorAll('select').length).toBe(2);
    view.destroy();
  });
  it('shows formatted excess balances and preserves customer entitlement guidance', async () => {
    await TestBed.configureTestingModule({
      imports: [FormsModule, CommonModule],
      declarations: [CustomerTiersComponent],
      providers: [
        { provide: HttpClient, useValue: http },
        { provide: AuthenticationService, useValue: auth },
      ],
      schemas: [NO_ERRORS_SCHEMA],
    }).compileComponents();
    const view = TestBed.createComponent(CustomerTiersComponent);
    view.componentInstance.select({ id: 17, displayName: 'Synthetic customer' });
    view.componentInstance.record = {
      revision: 1,
      enforcementEnabled: true,
      reviews: [],
      balanceExceptions: [
        { accountNumber: 'LOCAL-17', balance: 301250.5, ceiling: 300000, excess: 1250.5, freshCreditsBlocked: true },
      ],
    };
    view.detectChanges();
    const text = view.nativeElement.textContent;
    expect(text).toContain('301,250.50');
    expect(text).toContain('1,250.50');
    expect(text).toContain('Blocked until resolved');
    expect(text).toContain('No funds are removed automatically');
    view.destroy();
  });
});
