import { Component, OnDestroy, OnInit, ChangeDetectionStrategy } from '@angular/core';
import { HttpClient, HttpContext, HttpHeaders, HttpParams } from '@angular/common/http';
import { forkJoin, of, Subject, Subscription } from 'rxjs';
import { takeUntil, timeout } from 'rxjs/operators';
import { AuthenticationService } from 'app/core/authentication/authentication.service';
import { BANCRO_INLINE_ERRORS } from 'app/core/http/inline-error-context';

@Component({
  selector: 'mifosx-onboarding-reviews',
  templateUrl: './onboarding-reviews.component.html',
  styleUrls: ['./onboarding-reviews.component.scss'],
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: false,
})
export class OnboardingReviewsComponent implements OnInit, OnDestroy {
  readonly endpoint = '/bancro/digital-banking/onboarding-applications';
  readonly statuses = [
    { value: 'SUBMITTED', label: 'Awaiting review' },
    { value: 'CORRECTION_REQUIRED', label: 'Returned for correction' },
    { value: 'APPROVAL_PROCESSING', label: 'Customer and login setup' },
    { value: 'REJECTED', label: 'Rejected' },
    { value: 'ALL', label: 'All applications' },
  ];
  readonly profileLabels: Record<string, string> = {
    firstName: 'First name',
    middleName: 'Middle name',
    lastName: 'Last name',
    dateOfBirth: 'Date of birth',
    mobileNumber: 'Mobile number',
    addressLine1: 'Address',
    addressLine2: 'Address continued',
    city: 'City',
    state: 'State',
    postalCode: 'Postal code',
    countryCode: 'Country',
  };
  status = 'SUBMITTED';
  rows: any[] = [];
  total = 0;
  page = 0;
  pageSize = 10;
  loading = false;
  reviewing = false;
  pending = false;
  error = '';
  reviewError = '';
  notice = '';
  selectedId = '';
  detail: any;
  approval: any;
  activation: any;
  mobile: any;
  existingLink: any;
  customerQuery = '';
  customerChoices: any[] = [];
  selectedCustomerId: number | null = null;
  searchingCustomers = false;
  linkError = '';
  private customerRequest: Subscription;
  note = '';
  activationDate = '';
  imageUrl = '';
  documentIsPdf = false;
  imageLoading = false;
  private listRequest: Subscription;
  private detailRequest: Subscription;
  private imageRequest: Subscription;
  private readonly destroyed = new Subject<void>();
  constructor(
    private http: HttpClient,
    private auth: AuthenticationService,
  ) {}
  has(permission: string): boolean {
    const permissions = this.auth.getCredentials()?.permissions || [];
    return (
      permissions.includes('ALL_FUNCTIONS') ||
      permissions.includes(permission) ||
      (permission.startsWith('READ_') && permissions.includes('ALL_FUNCTIONS_READ'))
    );
  }
  get canReviewLink(): boolean {
    return this.has('CREATE_USER') || this.has('CREATE_USER_CHECKER');
  }
  get linkPending(): boolean {
    return this.existingLink?.status === 'PENDING';
  }
  get canDecideLink(): boolean {
    return (
      this.canDecide &&
      this.noteValid &&
      this.has('CREATE_USER_CHECKER') &&
      this.linkPending &&
      !!this.auth.getCredentials()?.userId &&
      Number(this.existingLink.makerId) !== Number(this.auth.getCredentials()?.userId)
    );
  }
  get profileKeys(): string[] {
    return Object.keys(this.detail?.draft?.profile || {}).filter((k) => !!this.profileLabels[k]);
  }
  get lastRow(): number {
    return Math.min(this.total, (this.page + 1) * this.pageSize);
  }
  get canDecide(): boolean {
    return !this.pending && !this.reviewing && !this.reviewError && !!this.detail;
  }
  get noteValid(): boolean {
    return this.note.trim().length >= 10 && this.note.length <= 1000;
  }
  get title(): string {
    return (
      [this.detail?.draft?.profile?.firstName, this.detail?.draft?.profile?.lastName].filter(Boolean).join(' ') ||
      'Review application'
    );
  }
  private options() {
    return { context: new HttpContext().set(BANCRO_INLINE_ERRORS, true) };
  }
  ngOnInit() {
    this.load();
  }
  load(reset: boolean = false) {
    if (this.pending) {
      return;
    }
    this.listRequest?.unsubscribe();
    this.rows = [];
    this.total = 0;
    this.error = '';
    if (reset) {
      this.page = 0;
    }
    if (!this.has('READ_CLIENT')) {
      this.error = 'You do not have permission to review customer onboarding.';
      return;
    }
    this.loading = true;
    const params = new HttpParams()
      .set('status', this.status)
      .set('offset', String(this.page * this.pageSize))
      .set('limit', String(this.pageSize));
    this.listRequest = this.http
      .get<any>(this.endpoint, { ...this.options(), params })
      .pipe(timeout(30000), takeUntil(this.destroyed))
      .subscribe({
        next: (result) => {
          this.rows = result.items || [];
          this.total = result.total || 0;
          this.loading = false;
        },
        error: () => {
          this.loading = false;
          this.error = 'Onboarding applications could not be loaded. Refresh to retry.';
        },
      });
  }
  move(delta: number) {
    if (this.loading || this.pending || this.page + delta < 0 || (this.page + delta) * this.pageSize >= this.total) {
      return;
    }
    this.page += delta;
    this.load();
  }
  label(status: string): string {
    const labels: Record<string, string> = {
      AWAITING_CUSTOMER_CREATION: 'Awaiting customer creation',
      KYC_REQUIRED: 'Evidence required',
      READY_FOR_STAFF_ACTIVATION: 'Ready for activation',
      ACTIVE_ACCESS_PENDING: 'Active · login setup needed',
      ACTIVE_LOGIN_PROVISIONED: 'Active · login ready',
      CUSTOMER_NOT_ELIGIBLE: 'Review customer status',
      NOT_STARTED: 'Not started',
      RESERVED: 'Setup reserved',
      CORE_APPROVAL_PENDING: 'Awaiting core checker',
      CORE_REJECTED: 'Core request rejected',
      CORE_FAILED_REVIEW_REQUIRED: 'Review failed core request',
      PROCESSING: 'Processing',
      CREDENTIAL_HANDOFF_PENDING: 'Ready to finish login setup',
      LOGIN_PROVISIONED: 'Ready to sign in',
    };
    return this.statuses.find((s) => s.value === status)?.label || labels[status] || 'Review required';
  }
  review(id: string) {
    if (this.pending || !this.has('READ_CLIENT')) {
      return;
    }
    this.detailRequest?.unsubscribe();
    this.clearImage();
    this.selectedId = id;
    this.reviewing = true;
    this.reviewError = '';
    this.detail = null;
    this.approval = null;
    this.activation = null;
    this.mobile = null;
    this.existingLink = null;
    this.customerRequest?.unsubscribe();
    this.customerChoices = [];
    this.selectedCustomerId = null;
    this.linkError = '';
    this.searchingCustomers = false;
    this.detailRequest = forkJoin({
      detail: this.http.get<any>(this.endpoint + '/' + id, this.options()),
      approval: this.http.get<any>(this.endpoint + '/' + id + '/approval', this.options()),
      activation: this.http.get<any>(this.endpoint + '/' + id + '/activation-checks', this.options()),
      existingLink: this.canReviewLink
        ? this.http.get<any>(this.endpoint + '/' + id + '/existing-customer-link', this.options())
        : of(null),
      mobile: this.has('READ_USER')
        ? this.http.get<any>(this.endpoint + '/' + id + '/mobile-access', this.options())
        : of(null),
    })
      .pipe(timeout(30000), takeUntil(this.destroyed))
      .subscribe({
        next: (result) => {
          this.detail = result.detail;
          this.approval = result.approval;
          this.activation = result.activation;
          this.mobile = result.mobile;
          this.existingLink = result.existingLink;
          this.reviewing = false;
        },
        error: () => {
          this.reviewing = false;
          this.reviewError = 'The review could not be loaded. Refresh it before making a decision.';
        },
      });
  }
  close() {
    if (!this.pending) {
      this.detailRequest?.unsubscribe();
      this.selectedId = '';
      this.detail = null;
      this.note = '';
      this.activationDate = '';
      this.clearImage();
    }
  }
  image(type: number) {
    if (!this.selectedId || this.pending) {
      return;
    }
    this.clearImage();
    this.imageLoading = true;
    this.imageRequest = this.http
      .get(this.endpoint + '/' + this.selectedId + '/documents/' + type, { ...this.options(), responseType: 'blob' })
      .pipe(timeout(30000), takeUntil(this.destroyed))
      .subscribe({
        next: (blob) => {
          this.imageLoading = false;
          if (!['image/png', 'application/pdf'].includes(blob.type)) {
            this.reviewError = 'The document format could not be verified. Reload the review before continuing.';
            return;
          }
          this.documentIsPdf = blob.type === 'application/pdf';
          this.imageUrl = URL.createObjectURL(blob);
        },
        error: () => {
          this.imageLoading = false;
          this.reviewError = 'The submitted document could not be loaded. Refresh the review before proceeding.';
        },
      });
  }
  clearImage() {
    this.imageRequest?.unsubscribe();
    if (this.imageUrl) {
      URL.revokeObjectURL(this.imageUrl);
    }
    this.imageUrl = '';
    this.documentIsPdf = false;
    this.imageLoading = false;
  }
  decide(action: 'requestCorrection' | 'reject' | 'approve' | 'evidence' | 'activate' | 'mobile') {
    if (!this.canDecide) {
      return;
    }
    let path = this.endpoint + '/' + this.selectedId;
    let body: any = {};
    let headers = new HttpHeaders();
    if (['requestCorrection', 'reject', 'approve'].includes(action)) {
      if (!this.has('CREATE_CLIENT_CHECKER') || this.detail.status !== 'SUBMITTED' || !this.noteValid) {
        return;
      }
      if (action === 'approve') {
        if (
          !this.has('CREATE_CLIENT') ||
          ['PENDING', 'APPROVED'].includes(this.existingLink?.status) ||
          !this.detail.reviewChecks?.currentRequirementsSatisfied
        ) {
          return;
        }
        path += '/approval';
        body = { revision: this.detail.revision, note: this.note.trim() };
      } else {
        body = { revision: this.detail.revision, decision: action, note: this.note.trim() };
      }
    } else if (action === 'evidence') {
      if (
        !this.has('CREATE_CLIENT_CHECKER') ||
        !this.has('CREATE_DOCUMENT') ||
        !['KYC_REQUIRED', 'READY_FOR_STAFF_ACTIVATION'].includes(this.activation?.state)
      ) {
        return;
      }
      path += '/evidence-transfer';
    } else if (action === 'activate') {
      if (
        !this.has('ACTIVATE_CLIENT') ||
        this.activation?.state !== 'READY_FOR_STAFF_ACTIVATION' ||
        !/^\d{4}-\d{2}-\d{2}$/.test(this.activationDate)
      ) {
        return;
      }
      path = '/clients/' + this.activation.clientId + '?command=activate';
      body = { activationDate: this.activationDate, dateFormat: 'yyyy-MM-dd', locale: 'en' };
      headers = headers.set('Idempotency-Key', 'DA-' + this.selectedId + '-' + this.activationDate);
    } else {
      if (
        !this.has('CREATE_CLIENT_CHECKER') ||
        !this.has('CREATE_USER') ||
        !this.has('READ_USER') ||
        (!this.activation?.customerActive && this.existingLink?.status !== 'APPROVED') ||
        this.mobile?.status === 'LOGIN_PROVISIONED'
      ) {
        return;
      }
      path += '/mobile-access';
    }
    this.pending = true;
    this.http
      .post<any>(path, body, { ...this.options(), headers })
      .pipe(timeout(60000), takeUntil(this.destroyed))
      .subscribe({
        next: (result) => {
          this.pending = false;
          this.notice =
            action === 'mobile' && result.status === 'LOGIN_PROVISIONED'
              ? 'Customer login is ready. The customer must sign in with their password and authenticator.'
              : 'Request recorded. Review the updated status before the next step.';
          this.review(this.selectedId);
          this.load();
        },
        error: () => {
          this.pending = false;
          this.reviewError =
            'The action could not be confirmed. Your entries are preserved. Refresh the review before retrying; the request may already have completed.';
        },
      });
  }
  searchCustomers() {
    if (!this.canDecide || !this.has('CREATE_USER') || this.customerQuery.trim().length < 2) {
      return;
    }
    this.customerRequest?.unsubscribe();
    this.searchingCustomers = true;
    this.customerChoices = [];
    this.selectedCustomerId = null;
    this.linkError = '';
    const params = new HttpParams()
      .set('displayName', this.customerQuery.trim())
      .set('officeId', String(this.detail.office_id))
      .set('limit', '30')
      .set('offset', '0')
      .set('orderBy', 'displayName')
      .set('sortOrder', 'ASC');
    this.customerRequest = this.http
      .get<any>('/clients', { ...this.options(), params })
      .pipe(timeout(30000), takeUntil(this.destroyed))
      .subscribe({
        next: (result) => {
          this.customerChoices = (result.pageItems || result || []).filter(
            (c: any) => c.active === true || c.status?.active === true || c.status?.id === 300,
          );
          this.searchingCustomers = false;
        },
        error: () => {
          this.searchingCustomers = false;
          this.linkError = 'Customer search failed. Retry the search; your review note is preserved.';
        },
      });
  }
  link(action: 'propose' | 'approve' | 'reject') {
    if (!this.canDecide || !this.noteValid) {
      return;
    }
    let path = this.endpoint + '/' + this.selectedId + '/existing-customer-link';
    let body: any;
    if (action === 'propose') {
      if (
        !this.has('CREATE_USER') ||
        this.linkPending ||
        this.existingLink?.status === 'APPROVED' ||
        !this.customerChoices.some((c) => c.id === this.selectedCustomerId)
      ) {
        return;
      }
      body = { clientId: this.selectedCustomerId, revision: this.detail.revision, note: this.note.trim() };
    } else {
      if (!this.canDecideLink) {
        return;
      }
      path += '/decision';
      body = { revision: this.existingLink.revision, decision: action, note: this.note.trim() };
    }
    this.pending = true;
    this.linkError = '';
    this.http
      .post<any>(path, body, this.options())
      .pipe(timeout(60000), takeUntil(this.destroyed))
      .subscribe({
        next: () => {
          this.pending = false;
          this.notice =
            action === 'propose'
              ? 'Link proposed. A different authorised staff member must review it.'
              : 'Link decision recorded. Review the updated status before setting up mobile access.';
          this.review(this.selectedId);
        },
        error: () => {
          this.pending = false;
          this.reviewError =
            'The linking action could not be confirmed. Your note is preserved. Refresh the review before retrying; identity mismatches or an existing login require assisted review.';
        },
      });
  }
  ngOnDestroy() {
    this.customerRequest?.unsubscribe();
    this.listRequest?.unsubscribe();
    this.detailRequest?.unsubscribe();
    this.clearImage();
    this.destroyed.next();
    this.destroyed.complete();
  }
}
