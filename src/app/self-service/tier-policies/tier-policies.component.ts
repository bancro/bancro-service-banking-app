import { Component, OnInit, OnDestroy, ChangeDetectionStrategy } from '@angular/core';
import { HttpClient, HttpContext, HttpParams } from '@angular/common/http';
import { Subject } from 'rxjs';
import { takeUntil, timeout } from 'rxjs/operators';
import { AuthenticationService } from 'app/core/authentication/authentication.service';
import { BANCRO_INLINE_ERRORS } from 'app/core/http/inline-error-context';
@Component({
  selector: 'mifosx-tier-policies',
  templateUrl: './tier-policies.component.html',
  styleUrls: ['../task-management/task-management.component.scss', './tier-policies.component.scss'],
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: false,
})
export class TierPoliciesComponent implements OnInit, OnDestroy {
  productQuery = '';
  productOptions: any[] = [];
  productRules: any[] = [];
  selectedProductId: number | null = null;
  searchingProducts = false;
  profile = 'BANK_ACCOUNT';
  effectiveDate = '';
  reason = '';
  decisionReason = '';
  tiers: any[] = [];
  rows: any[] = [];
  total = 0;
  page = 0;
  loading = false;
  pending = false;
  uncertain = false;
  error = '';
  notice = '';
  selected: any;
  private refreshedAfterFailure = true;
  private base = '/bancro/digital-banking/nigeria-tier-policies';
  private end = new Subject<void>();
  constructor(
    private http: HttpClient,
    private auth: AuthenticationService,
  ) {
    this.defaults();
  }
  has(p: string) {
    const permissions = this.auth.getCredentials()?.permissions || [];
    return permissions.includes('ALL_FUNCTIONS') || permissions.includes(p);
  }
  get canRead() {
    return this.has('READ_CONFIGURATION') || this.has('ALL_FUNCTIONS_READ');
  }
  get canPropose() {
    return this.canRead && this.has('UPDATE_CONFIGURATION');
  }
  get canDecide() {
    return (
      this.canRead &&
      this.has('UPDATE_CONFIGURATION_CHECKER') &&
      this.selected?.state === 'PENDING' &&
      Number.isFinite(Number(this.auth.getCredentials()?.userId)) &&
      Number(this.selected.maker_id) !== Number(this.auth.getCredentials()?.userId) &&
      !this.uncertain
    );
  }
  defaults() {
    this.tiers = [1, 2, 3].map((tier) => ({
      tier,
      identity: tier === 1 ? 'BVN_OR_NIN' : 'BVN_AND_NIN',
      singleCreditLimit: this.profile === 'BANK_ACCOUNT' ? (tier === 1 ? '50000' : tier === 2 ? '100000' : '') : '',
      balanceLimit: tier === 1 ? '300000' : tier === 2 ? '500000' : '',
      dailyDebitLimit:
        this.profile === 'MOBILE_MONEY' ? (tier === 1 ? '50000' : tier === 2 ? '200000' : '5000000') : '',
    }));
  }
  searchProducts() {
    if (!this.canPropose || this.pending || this.searchingProducts) {
      return;
    }
    this.searchingProducts = true;
    this.productOptions = [];
    this.selectedProductId = null;
    this.http
      .get<any>(this.base + '/products', {
        params: new HttpParams().set('search', this.productQuery.trim()).set('limit', '100'),
        context: new HttpContext().set(BANCRO_INLINE_ERRORS, true),
      })
      .pipe(timeout(30000), takeUntil(this.end))
      .subscribe({
        next: (r) => {
          this.productOptions = r.pageItems || [];
          this.searchingProducts = false;
        },
        error: () => {
          this.searchingProducts = false;
          this.error = 'Tier policies > Product search: unable to load eligible NGN savings products.';
        },
      });
  }
  addProduct() {
    if (this.pending) {
      return;
    }
    const product = this.productOptions.find((p) => p.id === this.selectedProductId);
    if (!product || this.productRules.some((r) => r.productId === product.id)) {
      return;
    }
    this.productRules.push({ productId: product.id, name: product.name, tiers: [1, 2, 3] });
    this.selectedProductId = null;
  }
  removeProduct(id: number) {
    if (!this.pending) {
      this.productRules = this.productRules.filter((p) => p.productId !== id);
    }
  }
  toggleTier(rule: any, tier: number) {
    if (this.pending) {
      return;
    }
    rule.tiers = rule.tiers.includes(tier)
      ? rule.tiers.filter((n: number) => n !== tier)
      : [...rule.tiers, tier].sort();
  }
  get productsValid() {
    return this.productRules.every((r) => r.tiers.length > 0);
  }
  ngOnInit() {
    this.load();
  }
  load() {
    if (this.loading || this.pending) {
      return;
    }
    this.error = '';
    if (!this.canRead) {
      this.error = 'Tier policies: configuration-read permission is required.';
      return;
    }
    this.loading = true;
    this.http
      .get<any>(this.base, {
        params: new HttpParams().set('offset', String(this.page * 10)).set('limit', '10'),
        context: new HttpContext().set(BANCRO_INLINE_ERRORS, true),
      })
      .pipe(timeout(30000), takeUntil(this.end))
      .subscribe({
        next: (r) => {
          this.rows = r.pageItems || [];
          this.total = r.totalFilteredRecords || 0;
          this.loading = false;
          this.refreshedAfterFailure = true;
        },
        error: () => {
          this.loading = false;
          this.error = 'Tier policies: unable to load configuration. Head-office access and current MFA are required.';
        },
      });
  }
  review(row: any) {
    if (this.pending || this.loading || (this.uncertain && !this.refreshedAfterFailure)) {
      return;
    }
    try {
      this.selected = { ...row, policy: JSON.parse(row.policy_json) };
      this.decisionReason = '';
      this.uncertain = false;
    } catch {
      this.error = 'Tier policy cannot be displayed. Refresh the queue.';
    }
  }
  move(delta: number) {
    if (this.loading || this.pending || this.page + delta < 0 || (this.page + delta) * 10 >= this.total) {
      return;
    }
    this.page += delta;
    this.load();
  }
  propose() {
    if (
      !this.canPropose ||
      this.pending ||
      this.loading ||
      this.uncertain ||
      !this.reason.trim() ||
      !this.effectiveDate ||
      !this.productsValid
    ) {
      return;
    }
    const tiers = this.tiers.map((t) => ({
      ...t,
      singleCreditLimit: t.singleCreditLimit || null,
      balanceLimit: t.balanceLimit || null,
      dailyDebitLimit: t.dailyDebitLimit || null,
    }));
    this.send(
      this.base,
      {
        profile: this.profile,
        effectiveDate: this.effectiveDate,
        reason: this.reason.trim(),
        tiers,
        products: this.productRules.map(({ productId, tiers: allowedTiers }) => ({ productId, tiers: allowedTiers })),
      },
      'Policy submitted for independent review. Account enforcement remains off.',
    );
  }
  decide(decision: string) {
    if (
      !this.canDecide ||
      this.pending ||
      this.loading ||
      !this.decisionReason.trim() ||
      !['approve', 'reject'].includes(decision)
    ) {
      return;
    }
    this.send(
      this.base + '/' + encodeURIComponent(this.selected.id) + '/decision',
      { decision, reason: this.decisionReason.trim() },
      'Policy decision recorded. Existing accounts and transaction limits are unchanged.',
    );
  }
  private send(url: string, body: any, notice: string) {
    this.pending = true;
    this.error = '';
    this.notice = '';
    this.http
      .post<any>(url, body, { context: new HttpContext().set(BANCRO_INLINE_ERRORS, true) })
      .pipe(timeout(30000), takeUntil(this.end))
      .subscribe({
        next: (r) => {
          this.pending = false;
          this.notice = notice;
          this.review(r);
          this.load();
        },
        error: () => {
          this.pending = false;
          this.uncertain = true;
          this.refreshedAfterFailure = false;
          this.error =
            'Tier policies: save could not be confirmed. Your entries are preserved. Refresh and review the queue before retrying.';
        },
      });
  }
  ngOnDestroy() {
    this.end.next();
    this.end.complete();
  }
}
