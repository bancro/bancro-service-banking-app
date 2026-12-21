import { of, Subject, throwError } from 'rxjs';
import { TestBed } from '@angular/core/testing';
import { FormsModule } from '@angular/forms';
import { CommonModule } from '@angular/common';
import { NO_ERRORS_SCHEMA } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { AuthenticationService } from 'app/core/authentication/authentication.service';
import { PaymentPoliciesComponent } from './payment-policies.component';

describe('Mobile payment policies', () => {
  let http: any, auth: any, component: PaymentPoliciesComponent;
  const record = {
    id: 'proposal',
    maker_id: 1,
    state: 'PENDING',
    policy_json:
      '{"name":"Synthetic policy","maximumPerTransfer":500,"maximumDaily":1000,"additionalMfaFrom":100,"transfersEnabled":true,"reason":"Local review"}',
  };
  const response = {
    activeVersion: 3,
    activeId: 'active',
    enforcementEnabled: false,
    pageItems: [record],
    totalFilteredRecords: 1,
  };
  beforeEach(() => {
    http = jasmine.createSpyObj('HttpClient', ['get', 'post']);
    http.get.and.returnValue(of(response));
    auth = {
      getCredentials: () => ({
        userId: 2,
        permissions: ['READ_CONFIGURATION', 'UPDATE_CONFIGURATION', 'UPDATE_CONFIGURATION_CHECKER'],
      }),
    };
    component = new PaymentPoliciesComponent(http, auth);
  });
  afterEach(() => component.ngOnDestroy());
  function form() {
    Object.assign(component, {
      name: 'Standard mobile',
      reason: 'Reviewed ceilings',
      maximumPerTransfer: '500',
      maximumDaily: '1000',
      additionalMfaFrom: '100',
      activeVersion: 3,
    });
  }
  it('does not fetch policies without read permission', () => {
    auth.getCredentials = () => ({ permissions: [] as string[] });
    component.load();
    expect(http.get).not.toHaveBeenCalled();
  });
  it('shows activation separately from enforcement and keeps policy values', () => {
    component.load();
    expect(component.activeVersion).toBe(3);
    expect(component.enforcementEnabled).toBe(false);
    expect(component.rows[0].policy.name).toBe('Synthetic policy');
  });
  it('cannot submit before loading a base version', () => {
    form();
    component.activeVersion = null;
    component.propose();
    expect(http.post).not.toHaveBeenCalled();
  });
  it('rejects invalid amount precision and ceiling relationships', () => {
    form();
    component.maximumPerTransfer = '500.001';
    expect(component.validProposal).toBe(false);
    component.maximumPerTransfer = '500';
    component.maximumDaily = '499';
    expect(component.validProposal).toBe(false);
    component.maximumDaily = '1000';
    component.additionalMfaFrom = '501';
    expect(component.validProposal).toBe(false);
  });
  it('sends the reviewed base version and retains exact money text', () => {
    form();
    http.post.and.returnValue(of({}));
    component.propose();
    const body = http.post.calls.mostRecent().args[1];
    expect(body.baseVersion).toBe(3);
    expect(body.maximumPerTransfer).toBe('500');
    expect(body.baselineMfaRequired).toBeUndefined();
    expect(body.maximumTransfersPerDay).toBe(0);
    expect(component.notice).toContain('Another authorized');
  });
  it('validates the bank count cap and includes it in independent review', () => {
    form();
    for (const count of ['-1', '1.5', '10001', '', '1e2']) {
      component.maximumTransfersPerDay = count;
      expect(component.validProposal).toBe(false);
    }
    component.maximumTransfersPerDay = '25';
    http.post.and.returnValue(of({}));
    component.propose();
    expect(http.post.calls.mostRecent().args[1].maximumTransfersPerDay).toBe(25);
  });
  it('preserves the form and requires refresh after an uncertain save', () => {
    form();
    http.post.and.returnValue(throwError(() => new Error('timeout')));
    component.propose();
    expect(component.uncertain).toBe(true);
    expect(component.maximumPerTransfer).toBe('500');
    component.propose();
    expect(http.post).toHaveBeenCalledTimes(1);
    component.load();
    expect(component.uncertain).toBe(false);
  });
  it('cannot post twice while request is pending', () => {
    form();
    http.post.and.returnValue(new Subject());
    component.propose();
    component.propose();
    expect(http.post).toHaveBeenCalledTimes(1);
  });
  it('hides decision actions from the maker', () => {
    component.load();
    component.review(component.rows[0]);
    auth.getCredentials = () => ({ userId: 1, permissions: ['ALL_FUNCTIONS'] });
    expect(component.canDecide).toBe(false);
    component.decisionReason = 'own';
    component.decide('approve');
    expect(http.post).not.toHaveBeenCalled();
  });
  it('requires a separate checker permission and reason', () => {
    component.load();
    component.review(component.rows[0]);
    auth.getCredentials = () => ({ userId: 2, permissions: ['READ_CONFIGURATION', 'UPDATE_CONFIGURATION'] });
    expect(component.canDecide).toBe(false);
  });
  it('sends an independent approval with only decision and reason', () => {
    component.load();
    component.review(component.rows[0]);
    component.decisionReason = 'Independent review';
    http.post.and.returnValue(of({}));
    component.decide('approve');
    expect(http.post.calls.mostRecent().args[0]).toContain('/proposal/decision');
    expect(http.post.calls.mostRecent().args[1]).toEqual({ decision: 'approve', reason: 'Independent review' });
    expect(component.selected).toBeNull();
  });
  it('refresh clears stale selection before showing a newer version', () => {
    component.load();
    component.review(component.rows[0]);
    component.load();
    expect(component.selected).toBeNull();
  });
  it('cannot review malformed records', () => {
    http.get.and.returnValue(of({ ...response, pageItems: [{ ...record, policy_json: 'invalid' }] }));
    component.load();
    component.review(component.rows[0]);
    expect(component.selected).toBeNull();
  });
  it('failed list load removes the base version and stale rows', () => {
    component.load();
    http.get.and.returnValue(throwError(() => new Error()));
    component.load();
    expect(component.activeVersion).toBeNull();
    expect(component.rows.length).toBe(0);
    expect(component.error).toContain('Payment policies > List');
  });
  it('does not allow unknown checker identities or decided proposals', () => {
    component.load();
    component.review(component.rows[0]);
    auth.getCredentials = () => ({ permissions: ['ALL_FUNCTIONS'] });
    expect(component.canDecide).toBe(false);
  });
  it('pages only within available records', () => {
    component.total = 1;
    component.move(-1);
    component.move(1);
    expect(http.get).not.toHaveBeenCalled();
  });
  it('formats amount previews without rounding exact decimal text', () => {
    expect(component.amountPreview('99999999999999.99')).toBe('99,999,999,999,999.99');
    expect(component.amountPreview('abc')).toBe('');
    expect(component.amountPreview('1000.5')).toBe('1,000.50');
  });
  it('renders the real form, baseline notice and independent review controls', async () => {
    await TestBed.configureTestingModule({
      imports: [FormsModule, CommonModule],
      declarations: [PaymentPoliciesComponent],
      providers: [
        { provide: HttpClient, useValue: http },
        { provide: AuthenticationService, useValue: auth },
      ],
      schemas: [NO_ERRORS_SCHEMA],
    }).compileComponents();
    const view = TestBed.createComponent(PaymentPoliciesComponent);
    view.detectChanges();
    view.componentInstance.review(view.componentInstance.rows[0]);
    view.detectChanges();
    expect(view.nativeElement.textContent).toContain('PIN + fresh MFA');
    expect(view.nativeElement.textContent).toContain('Approve policy');
    expect(view.nativeElement.querySelectorAll('form').length).toBe(1);
    view.destroy();
  });
});
