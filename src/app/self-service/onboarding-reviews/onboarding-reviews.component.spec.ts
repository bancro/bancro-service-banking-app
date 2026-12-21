import { of, Subject, throwError } from 'rxjs';

import { TestBed } from '@angular/core/testing';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { HttpClient } from '@angular/common/http';
import { AuthenticationService } from 'app/core/authentication/authentication.service';
import { OnboardingReviewsComponent } from './onboarding-reviews.component';

describe('Digital onboarding review', () => {
  let http: any;
  let auth: any;
  let component: OnboardingReviewsComponent;
  const detail: any = {
    status: 'SUBMITTED',
    revision: 3,
    draft: { profile: { firstName: 'Synthetic', lastName: 'Applicant' } },
    documents: [],
    reviewChecks: { currentRequirementsSatisfied: true, blockers: [] },
  };
  beforeEach(() => {
    http = jasmine.createSpyObj('http', ['get', 'post']);
    http.get.and.callFake((path: string) =>
      of(
        path.endsWith('/approval')
          ? {}
          : path.endsWith('/activation-checks')
          ? { state: 'AWAITING_CUSTOMER_CREATION' }
          : path.endsWith('/mobile-access')
          ? { status: 'NOT_STARTED' }
          : detail,
      ),
    );
    http.post.and.returnValue(of({}));
    auth = { getCredentials: () => ({ permissions: ['ALL_FUNCTIONS'] }) };
    component = new OnboardingReviewsComponent(http, auth);
  });
  afterEach(() => component.ngOnDestroy());
  it('does not query applications without read access', () => {
    auth.getCredentials = () => ({ permissions: [] as string[] });
    component.load();
    expect(http.get).not.toHaveBeenCalled();
    expect(component.error).toContain('permission');
  });
  it('sends status and paging to the backend', () => {
    component.status = 'ALL';
    component.page = 2;
    http.get.and.returnValue(of({ items: [], total: 30 }));
    component.load();
    const p = http.get.calls.mostRecent().args[1].params;
    expect(p.get('status')).toBe('ALL');
    expect(p.get('offset')).toBe('20');
  });
  it('loads status without requesting user details for a client-only reviewer', () => {
    auth.getCredentials = () => ({ permissions: ['READ_CLIENT'] });
    component.review('test');
    expect(http.get.calls.count()).toBe(3);
    expect(component.mobile).toBeNull();
    expect(component.title).toBe('Synthetic Applicant');
  });
  it('blocks read-only customer approval', () => {
    auth.getCredentials = () => ({ permissions: ['ALL_FUNCTIONS_READ'] });
    component.review('test');
    component.note = 'Reviewed synthetic evidence';
    component.decide('approve');
    expect(http.post).not.toHaveBeenCalled();
  });
  it('requires a valid note and current blockers cleared', () => {
    component.review('test');
    component.decide('approve');
    expect(http.post).not.toHaveBeenCalled();
    component.note = 'Reviewed synthetic evidence';
    component.detail = { ...detail, reviewChecks: { currentRequirementsSatisfied: false } };
    component.decide('approve');
    expect(http.post).not.toHaveBeenCalled();
  });
  it('posts the reviewed revision and prevents double decisions', () => {
    component.review('test');
    component.note = 'Reviewed synthetic evidence';
    http.post.and.returnValue(new Subject());
    component.decide('approve');
    component.decide('reject');
    expect(http.post.calls.count()).toBe(1);
    expect(http.post.calls.first().args[1]).toEqual({ revision: 3, note: 'Reviewed synthetic evidence' });
    component.close();
    expect(component.selectedId).toBe('test');
  });
  it('preserves entered notes and requires refresh after an ambiguous error', () => {
    component.review('test');
    component.note = 'Please provide clearer evidence';
    http.post.and.returnValue(throwError(new Error('timeout')));
    component.decide('requestCorrection');
    expect(component.note).toBe('Please provide clearer evidence');
    expect(component.reviewError).toContain('Refresh');
    component.decide('approve');
    expect(http.post.calls.count()).toBe(1);
  });
  it('does not activate a customer until KYC and date are ready', () => {
    component.review('test');
    component.activation = { state: 'KYC_REQUIRED', clientId: 20 };
    component.activationDate = '2026-12-15';
    component.decide('activate');
    expect(http.post).not.toHaveBeenCalled();
    component.activation.state = 'READY_FOR_STAFF_ACTIVATION';
    http.post.and.returnValue(new Subject());
    component.decide('activate');
    const call = http.post.calls.first().args;
    expect(call[0]).toBe('/clients/20?command=activate');
    expect(call[2].headers.get('Idempotency-Key')).toBe('DA-test-2026-12-15');
  });
  it('does not provision an inactive customer or reset a completed login', () => {
    component.review('test');
    component.decide('mobile');
    expect(http.post).not.toHaveBeenCalled();
    component.activation = { customerActive: true };
    component.mobile = { status: 'LOGIN_PROVISIONED' };
    component.decide('mobile');
    expect(http.post).not.toHaveBeenCalled();
  });
  it('blocks decisions when required review status is unavailable', () => {
    http.get.and.returnValue(throwError(new Error('unavailable')));
    component.review('test');
    expect(component.reviewError).toContain('Refresh');
    component.decide('mobile');
    expect(http.post).not.toHaveBeenCalled();
  });
  it('searches office-scoped active customers and sends the selected ID', () => {
    component.review('test');
    component.detail.office_id = 1;
    component.customerQuery = 'Synthetic';
    http.get.and.returnValue(
      of({
        pageItems: [
          { id: 12, displayName: 'Synthetic match', status: { id: 300 } },
          { id: 13, status: { id: 100 } },
        ],
      }),
    );
    component.searchCustomers();
    expect(component.customerChoices.length).toBe(1);
    expect(http.get.calls.mostRecent().args[1].params.get('officeId')).toBe('1');
    component.selectedCustomerId = 12;
    component.note = 'Identity checked against evidence';
    http.post.and.returnValue(new Subject());
    component.link('propose');
    expect(http.post.calls.first().args[0]).toBe(component.endpoint + '/test/existing-customer-link');
    expect(http.post.calls.first().args[1]).toEqual({
      clientId: 12,
      revision: 3,
      note: 'Identity checked against evidence',
    });
  });
  it('blocks duplicate customer creation while a link is pending', () => {
    component.review('test');
    component.existingLink = { status: 'PENDING' };
    component.note = 'Review of synthetic identity';
    component.decide('approve');
    expect(http.post).not.toHaveBeenCalled();
  });
  it('prevents self approval and sends the linking revision to an independent checker', () => {
    auth.getCredentials = () => ({ permissions: ['ALL_FUNCTIONS'], userId: 4 });
    component.review('test');
    component.note = 'Reviewed matching identity';
    component.existingLink = { status: 'PENDING', makerId: 4, revision: 8 };
    component.link('approve');
    expect(http.post).not.toHaveBeenCalled();
    component.existingLink.makerId = 3;
    http.post.and.returnValue(new Subject());
    component.link('approve');
    expect(http.post.calls.first().args[1]).toEqual({
      revision: 8,
      decision: 'approve',
      note: 'Reviewed matching identity',
    });
  });
  it('preserves the linking note and blocks retry until refreshed after an ambiguous error', () => {
    component.review('test');
    component.note = 'Reviewed matching identity';
    component.customerChoices = [{ id: 12 }];
    component.selectedCustomerId = 12;
    http.post.and.returnValue(throwError(new Error('timeout')));
    component.link('propose');
    component.link('propose');
    expect(http.post.calls.count()).toBe(1);
    expect(component.note).toBe('Reviewed matching identity');
    expect(component.reviewError).toContain('Refresh');
  });
  it('allows mobile provisioning after an approved existing customer link', () => {
    component.review('test');
    component.existingLink = { status: 'APPROVED', clientId: 12 };
    http.post.and.returnValue(new Subject());
    component.decide('mobile');
    expect(http.post.calls.first().args[0]).toContain('/mobile-access');
  });
  it('renders the review and configured status choices', async () => {
    await TestBed.configureTestingModule({
      imports: [CommonModule, FormsModule],
      declarations: [OnboardingReviewsComponent],
      providers: [
        { provide: HttpClient, useValue: http },
        { provide: AuthenticationService, useValue: auth },
      ],
    }).compileComponents();
    const fixture = TestBed.createComponent(OnboardingReviewsComponent);
    fixture.detectChanges();
    fixture.componentInstance.review('test');
    fixture.detectChanges();
    expect(fixture.nativeElement.textContent).toContain('Synthetic Applicant');
    expect(fixture.nativeElement.textContent).toContain('Approve customer creation');
    expect(fixture.nativeElement.querySelectorAll('select option').length).toBe(5);
    fixture.destroy();
  });
  it('recognises PDF evidence and revokes its temporary URL when closed', () => {
    component.selectedId = 'test';
    spyOn(URL, 'createObjectURL').and.returnValue('blob:synthetic-pdf');
    spyOn(URL, 'revokeObjectURL');
    http.get.and.returnValue(of(new Blob(['%PDF-synthetic'], { type: 'application/pdf' })));
    component.image(1);
    expect(component.documentIsPdf).toBe(true);
    expect(component.imageUrl).toBe('blob:synthetic-pdf');
    component.clearImage();
    expect(URL.revokeObjectURL).toHaveBeenCalledWith('blob:synthetic-pdf');
    expect(component.documentIsPdf).toBe(false);
  });
  it('rejects an unexpected document response type', () => {
    component.selectedId = 'test';
    spyOn(URL, 'createObjectURL');
    http.get.and.returnValue(of(new Blob(['<script>'], { type: 'text/html' })));
    component.image(1);
    expect(URL.createObjectURL).not.toHaveBeenCalled();
    expect(component.reviewError).toContain('format');
    expect(component.canDecide).toBe(false);
  });
});
