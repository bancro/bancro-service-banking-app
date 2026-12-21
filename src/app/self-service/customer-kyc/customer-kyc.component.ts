import { Component, OnDestroy, ChangeDetectionStrategy } from '@angular/core';
import { HttpClient, HttpContext, HttpParams } from '@angular/common/http';
import { Subject } from 'rxjs';
import { takeUntil, timeout } from 'rxjs/operators';
import { AuthenticationService } from 'app/core/authentication/authentication.service';
import { BANCRO_INLINE_ERRORS } from 'app/core/http/inline-error-context';
@Component({
  selector: 'mifosx-customer-kyc',
  templateUrl: './customer-kyc.component.html',
  styleUrls: ['../task-management/task-management.component.scss', './customer-kyc.component.scss'],
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: false,
})
export class CustomerKycComponent implements OnDestroy {
  query = '';
  customers: any[] = [];
  customer: any;
  decision: any;
  validUntil = '';
  evidenceReference = '';
  reviewNote = '';
  error = '';
  notice = '';
  loading = false;
  saving = false;
  reloadRequired = false;
  private end = new Subject<void>();
  private generation = 0;
  constructor(
    private http: HttpClient,
    private auth: AuthenticationService,
  ) {}
  has(permission: string) {
    const p = this.auth.getCredentials()?.permissions || [];
    return p.includes('ALL_FUNCTIONS') || p.includes(permission);
  }
  get canRead() {
    return this.has('READ_CLIENT') || this.has('ALL_FUNCTIONS_READ');
  }
  get canSave() {
    return (
      this.canRead &&
      this.has('UPDATE_CLIENT_CHECKER') &&
      this.customer &&
      this.decision &&
      !this.loading &&
      !this.saving &&
      !this.reloadRequired &&
      !!this.validUntil &&
      !!this.evidenceReference.trim() &&
      this.reviewNote.trim().length >= 10
    );
  }
  private options() {
    return { context: new HttpContext().set(BANCRO_INLINE_ERRORS, true) };
  }
  search() {
    if (!this.canRead || this.query.trim().length < 2 || this.saving) {
      return;
    }
    const generation = ++this.generation;
    this.loading = true;
    this.error = '';
    this.customers = [];
    this.customer = null;
    this.decision = null;
    this.notice = '';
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
        next: (data) => {
          if (generation !== this.generation) {
            return;
          }
          this.customers = data.pageItems || [];
          this.loading = false;
        },
        error: () => {
          if (generation !== this.generation) {
            return;
          }
          this.loading = false;
          this.error = 'Customer KYC > Search: unable to load customers. Retry your search.';
        },
      });
  }
  select(customer: any) {
    if (this.saving) {
      return;
    }
    this.customer = customer;
    this.decision = null;
    this.validUntil = '';
    this.evidenceReference = '';
    this.reviewNote = '';
    this.notice = '';
    this.reloadRequired = false;
    this.load();
  }
  load() {
    if (!this.customer || !this.canRead || this.saving) {
      return;
    }
    const id = this.customer.id,
      generation = ++this.generation;
    this.loading = true;
    this.error = '';
    this.http
      .get<any>(this.path(id), this.options())
      .pipe(timeout(15000), takeUntil(this.end))
      .subscribe({
        next: (data) => {
          if (generation !== this.generation) {
            return;
          }
          this.decision = data;
          this.loading = false;
          this.reloadRequired = false;
          this.validUntil = data.validUntil || this.validUntil;
          this.evidenceReference = data.evidenceReference || this.evidenceReference;
        },
        error: () => {
          if (generation !== this.generation) {
            return;
          }
          this.loading = false;
          this.reloadRequired = true;
          this.error = 'Customer KYC > Review: unable to load the current decision. Reload before saving.';
        },
      });
  }
  save(status: 'VALIDATED' | 'REVOKED') {
    if (!this.canSave) {
      return;
    }
    const id = this.customer.id;
    this.saving = true;
    this.error = '';
    this.notice = '';
    this.http
      .post<any>(
        this.path(id),
        {
          revision: this.decision.revision,
          status,
          validUntil: this.validUntil,
          evidenceReference: this.evidenceReference.trim(),
          reviewNote: this.reviewNote.trim(),
        },
        this.options(),
      )
      .pipe(timeout(15000), takeUntil(this.end))
      .subscribe({
        next: (data) => {
          this.decision = data;
          this.saving = false;
          this.reviewNote = '';
          this.notice =
            status === 'VALIDATED'
              ? 'KYC validation recorded. Eligible mobile products can use this decision.'
              : 'KYC validation revoked. New eligibility-based product openings are blocked.';
        },
        error: () => {
          this.saving = false;
          this.reloadRequired = true;
          this.error =
            'Customer KYC > Save: the decision could not be confirmed. Your inputs are preserved. Reload the current decision before retrying.';
        },
      });
  }
  private path(id: number) {
    return '/bancro/digital-banking/clients/' + id + '/kyc-validation';
  }
  ngOnDestroy() {
    this.end.next();
    this.end.complete();
  }
}
