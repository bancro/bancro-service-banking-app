import { Component, OnDestroy, ChangeDetectionStrategy } from '@angular/core';
import { HttpClient, HttpContext, HttpParams } from '@angular/common/http';
import { Subject, forkJoin } from 'rxjs';
import { takeUntil, timeout } from 'rxjs/operators';
import { AuthenticationService } from 'app/core/authentication/authentication.service';
import { BANCRO_INLINE_ERRORS } from 'app/core/http/inline-error-context';
@Component({
  selector: 'mifosx-customer-tiers',
  templateUrl: './customer-tiers.component.html',
  styleUrls: [
    '../task-management/task-management.component.scss',
    '../customer-kyc/customer-kyc.component.scss',
    './customer-tiers.component.scss',
  ],
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: false,
})
export class CustomerTiersComponent implements OnDestroy {
  query = '';
  customers: any[] = [];
  customer: any;
  record: any;
  policies: any[] = [];
  selected: any;
  tier = 1;
  policyId = '';
  bvnReference = '';
  ninReference = '';
  reason = '';
  decisionReason = '';
  loading = false;
  saving = false;
  reloadRequired = false;
  error = '';
  notice = '';
  private generation = 0;
  private end = new Subject<void>();
  readonly base = '/bancro/digital-banking/customer-tiers';
  constructor(
    private http: HttpClient,
    private auth: AuthenticationService,
  ) {}
  has(permission: string) {
    const p = this.auth.getCredentials()?.permissions || [];
    return p.includes('ALL_FUNCTIONS') || p.includes(permission);
  }
  get canRead() {
    return (this.has('READ_CLIENT') && this.has('READ_CONFIGURATION')) || this.has('ALL_FUNCTIONS_READ');
  }
  get ready() {
    return this.canRead && this.customer && this.record && !this.loading && !this.saving && !this.reloadRequired;
  }
  get canPropose() {
    return (
      this.ready &&
      this.has('UPDATE_CONFIGURATION') &&
      !this.record.reviews.some((r: any) => r.state === 'PENDING') &&
      this.policies.some((p) => p.id === this.policyId) &&
      [1, 2, 3].includes(this.tier) &&
      !!this.reason.trim() &&
      this.reason.length <= 500 &&
      this.bvnReference.length <= 100 &&
      this.ninReference.length <= 100 &&
      (this.tier === 1
        ? !!(this.bvnReference.trim() || this.ninReference.trim())
        : !!(this.bvnReference.trim() && this.ninReference.trim()))
    );
  }
  get canDecide() {
    const user = Number(this.auth.getCredentials()?.userId);
    return (
      this.ready &&
      this.has('UPDATE_CONFIGURATION_CHECKER') &&
      Number.isSafeInteger(user) &&
      user > 0 &&
      this.selected?.state === 'PENDING' &&
      Number(this.selected.maker_id) !== user &&
      !!this.decisionReason.trim()
    );
  }
  private options() {
    return { context: new HttpContext().set(BANCRO_INLINE_ERRORS, true) };
  }
  search() {
    if (!this.canRead || this.query.trim().length < 2 || this.saving) {
      return;
    }
    const g = ++this.generation;
    this.loading = true;
    this.error = '';
    this.customers = [];
    this.customer = null;
    this.record = null;
    this.selected = null;
    this.http
      .get<any>('/clients', {
        ...this.options(),
        params: new HttpParams()
          .set('displayName', this.query.trim())
          .set('paged', 'true')
          .set('limit', '20')
          .set('offset', '0'),
      })
      .pipe(timeout(15000), takeUntil(this.end))
      .subscribe({
        next: (r) => {
          if (g !== this.generation) {
            return;
          }
          this.customers = r.pageItems || [];
          this.loading = false;
        },
        error: () => {
          if (g !== this.generation) {
            return;
          }
          this.loading = false;
          this.error = 'Customer tiers > Search: unable to load customers. Retry.';
        },
      });
  }
  select(customer: any) {
    if (this.saving) {
      return;
    }
    this.customer = customer;
    this.record = null;
    this.selected = null;
    this.bvnReference = '';
    this.ninReference = '';
    this.reason = '';
    this.policyId = '';
    this.tier = 1;
    this.notice = '';
    this.load();
  }
  load() {
    if (!this.customer || !this.canRead || this.saving) {
      return;
    }
    const g = ++this.generation;
    this.loading = true;
    this.error = '';
    this.selected = null;
    this.record = null;
    forkJoin({
      record: this.http.get<any>(this.base + '/' + this.customer.id, this.options()),
      policies: this.http.get<any>('/bancro/digital-banking/nigeria-tier-policies', {
        ...this.options(),
        params: new HttpParams().set('offset', '0').set('limit', '100'),
      }),
    })
      .pipe(timeout(15000), takeUntil(this.end))
      .subscribe({
        next: (r) => {
          if (g !== this.generation) {
            return;
          }
          this.record = r.record;
          this.policies = (r.policies.pageItems || []).filter((p: any) => p.state === 'APPROVED');
          this.loading = false;
          this.reloadRequired = false;
        },
        error: () => {
          if (g !== this.generation) {
            return;
          }
          this.loading = false;
          this.reloadRequired = true;
          this.error =
            'Customer tiers > Review: could not refresh customer tier and policy history. Reload before saving.';
        },
      });
  }
  propose() {
    if (!this.canPropose) {
      return;
    }
    this.submit(
      this.base,
      {
        clientId: this.customer.id,
        tier: this.tier,
        policyId: this.policyId,
        baseRevision: this.record.revision,
        bvnEvidenceReference: this.bvnReference.trim(),
        ninEvidenceReference: this.ninReference.trim(),
        reason: this.reason.trim(),
      },
      'Tier proposal saved. Another authorized reviewer must decide it.',
    );
  }
  review(row: any) {
    if (!this.ready) {
      return;
    }
    this.selected = row;
    this.decisionReason = '';
  }
  decide(decision: 'approve' | 'reject') {
    if (!this.canDecide || !['approve', 'reject'].includes(decision)) {
      return;
    }
    this.submit(
      this.base + '/' + this.selected.id + '/decision',
      { decision, reason: this.decisionReason.trim() },
      decision === 'approve'
        ? 'Customer tier approved. Current bank policy still applies to each payment.'
        : 'Tier proposal rejected. The current tier is unchanged.',
    );
  }
  private submit(path: string, body: any, notice: string) {
    this.saving = true;
    this.error = '';
    this.notice = '';
    this.http
      .post<any>(path, body, this.options())
      .pipe(timeout(15000), takeUntil(this.end))
      .subscribe({
        next: () => {
          this.saving = false;
          this.notice = notice;
          this.load();
        },
        error: () => {
          this.saving = false;
          this.reloadRequired = true;
          this.error =
            'Customer tiers > Save: the result could not be confirmed. Inputs are preserved; reload the review before retrying.';
        },
      });
  }
  ngOnDestroy() {
    this.end.next();
    this.end.complete();
  }
}
