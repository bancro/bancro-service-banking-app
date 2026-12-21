import { of, throwError, Subject } from 'rxjs';
import { TierPoliciesComponent } from './tier-policies.component';
import { TestBed } from '@angular/core/testing';
import { HttpClient } from '@angular/common/http';
import { RouterTestingModule } from '@angular/router/testing';
import { NoopAnimationsModule } from '@angular/platform-browser/animations';
import { AuthenticationService } from 'app/core/authentication/authentication.service';
import { SelfServiceModule } from '../self-service.module';
describe('Nigeria tier policy configuration', () => {
  let c: TierPoliciesComponent;
  let http: any;
  let auth: any;
  beforeEach(() => {
    http = jasmine.createSpyObj('http', ['get', 'post']);
    http.get.and.returnValue(of({ pageItems: [], totalFilteredRecords: 0 }));
    http.post.and.returnValue(new Subject());
    auth = {
      getCredentials: () => ({
        userId: 2,
        permissions: ['READ_CONFIGURATION', 'UPDATE_CONFIGURATION', 'UPDATE_CONFIGURATION_CHECKER'],
      }),
    };
    c = new TierPoliciesComponent(http, auth);
  });
  it('distinguishes bank credit caps from wallet daily debit caps', () => {
    expect(c.tiers[0].singleCreditLimit).toBe('50000');
    expect(c.tiers[0].dailyDebitLimit).toBe('');
    c.profile = 'MOBILE_MONEY';
    c.defaults();
    expect(c.tiers[0].singleCreditLimit).toBe('');
    expect(c.tiers[2].dailyDebitLimit).toBe('5000000');
  });
  it('does not send unauthorized read requests', () => {
    auth.getCredentials = () => ({ permissions: [] as string[] });
    c.load();
    expect(http.get).not.toHaveBeenCalled();
  });
  it('sends optional empty limits as null without activation flags', () => {
    c.reason = 'Synthetic review';
    c.effectiveDate = '2026-12-16';
    c.propose();
    const body = http.post.calls.mostRecent().args[1];
    expect(body.tiers[0].dailyDebitLimit).toBeNull();
    expect(body.enforcementEnabled).toBeUndefined();
  });
  it('blocks self approval and unknown reviewer identity', () => {
    c.selected = { id: 'p', state: 'PENDING', maker_id: 2 };
    expect(c.canDecide).toBe(false);
    c.selected.maker_id = 1;
    auth.getCredentials = () => ({ permissions: ['ALL_FUNCTIONS'] });
    expect(c.canDecide).toBe(false);
  });
  it('allows independent review only with the checker permission', () => {
    c.selected = { id: 'p', state: 'PENDING', maker_id: 1 };
    c.decisionReason = 'Checked';
    c.decide('approve');
    expect(http.post.calls.mostRecent().args[1]).toEqual({ decision: 'approve', reason: 'Checked' });
    c.decide('approve');
    expect(http.post).toHaveBeenCalledTimes(1);
  });
  it('retains entered policy and blocks blind retry after failure', () => {
    c.reason = 'Keep me';
    c.effectiveDate = '2026-12-16';
    http.post.and.returnValue(throwError(() => new Error('timeout')));
    c.propose();
    c.propose();
    expect(c.reason).toBe('Keep me');
    expect(c.uncertain).toBe(true);
    expect(http.post).toHaveBeenCalledTimes(1);
  });
  it('requires a fresh queue before clearing an uncertain decision', () => {
    const row = { id: 'p', state: 'PENDING', maker_id: 1, policy_json: '{}' };
    c.review(row);
    c.decisionReason = 'Review';
    http.post.and.returnValue(throwError(() => new Error('timeout')));
    c.decide('approve');
    c.review(row);
    expect(c.uncertain).toBe(true);
    c.load();
    c.review(row);
    expect(c.uncertain).toBe(false);
  });
  it('includes only selected products and refuses empty tier lists', () => {
    c.productOptions = [{ id: 7, name: 'Synthetic savings' }];
    c.selectedProductId = 7;
    c.addProduct();
    c.selectedProductId = 7;
    c.addProduct();
    expect(c.productRules.length).toBe(1);
    const rule = c.productRules[0];
    c.toggleTier(rule, 1);
    c.toggleTier(rule, 2);
    c.toggleTier(rule, 3);
    expect(c.productsValid).toBe(false);
    c.reason = 'Review';
    c.effectiveDate = '2026-12-16';
    c.propose();
    expect(http.post).not.toHaveBeenCalled();
    c.toggleTier(rule, 2);
    c.propose();
    expect(http.post.calls.mostRecent().args[1].products).toEqual([{ productId: 7, tiers: [2] }]);
  });
  it('renders scope warning and tier amount inputs', async () => {
    await TestBed.configureTestingModule({
      imports: [SelfServiceModule, RouterTestingModule, NoopAnimationsModule],
      providers: [
        { provide: HttpClient, useValue: http },
        { provide: AuthenticationService, useValue: auth },
      ],
    }).compileComponents();
    const fixture = TestBed.createComponent(TierPoliciesComponent);
    fixture.detectChanges();
    await fixture.whenStable();
    fixture.detectChanges();
    expect(fixture.nativeElement.textContent).toContain('Approval does not activate tier enforcement');
    expect(fixture.nativeElement.querySelector('input[aria-label="Tier 1 single credit limit"]').value).toBe('50,000');
    fixture.destroy();
  });
});
