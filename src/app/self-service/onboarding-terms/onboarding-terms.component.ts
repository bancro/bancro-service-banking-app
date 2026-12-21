import { Component, OnInit, OnDestroy, ChangeDetectionStrategy } from '@angular/core';
import { HttpClient, HttpContext, HttpParams } from '@angular/common/http';
import { Subject } from 'rxjs';
import { takeUntil, timeout } from 'rxjs/operators';
import { AuthenticationService } from 'app/core/authentication/authentication.service';
import { BANCRO_INLINE_ERRORS } from 'app/core/http/inline-error-context';

@Component({
  selector: 'mifosx-onboarding-terms',
  templateUrl: './onboarding-terms.component.html',
  styleUrls: ['../task-management/task-management.component.scss', './onboarding-terms.component.scss'],
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: false,
})
export class OnboardingTermsComponent implements OnInit, OnDestroy {
  current: any;
  version = '';
  termsText = '';
  privacyText = '';
  officeId: number | null = null;
  enabled = false;
  offices: any[] = [];
  officeSearch = '';
  loading = false;
  searching = false;
  pending = false;
  uncertain = false;
  preview = false;
  error = '';
  notice = '';
  private refreshedAfterFailure = false;
  private reviewedBody = '';
  private base = '/bancro/digital-banking/onboarding-policy';
  private end = new Subject<void>();
  constructor(
    private http: HttpClient,
    private auth: AuthenticationService,
  ) {}
  has(p: string) {
    const permissions = this.auth.getCredentials()?.permissions || [];
    return permissions.includes('ALL_FUNCTIONS') || permissions.includes(p);
  }
  get canRead() {
    return this.has('READ_CONFIGURATION') || this.has('ALL_FUNCTIONS_READ');
  }
  get canWrite() {
    return this.canRead && this.has('UPDATE_CONFIGURATION');
  }
  get valid() {
    return (
      !!this.current &&
      /^[A-Za-z0-9._-]{1,80}$/.test(this.version) &&
      this.termsText.trim().length >= 20 &&
      this.termsText.length <= 20000 &&
      this.privacyText.trim().length >= 20 &&
      this.privacyText.length <= 20000 &&
      Number(this.officeId) > 0 &&
      !this.requiresNewVersion
    );
  }
  get requiresNewVersion() {
    return (
      this.current?.version === this.version &&
      (this.current.termsText !== this.termsText.trim() ||
        this.current.privacyText !== this.privacyText.trim() ||
        Number(this.current.officeId) !== Number(this.officeId))
    );
  }
  ngOnInit() {
    this.load();
    this.searchOffices();
  }
  load() {
    if (!this.canRead || this.loading || this.pending) {
      return;
    }
    this.loading = true;
    this.error = '';
    this.http
      .get<any>(this.base, { context: new HttpContext().set(BANCRO_INLINE_ERRORS, true) })
      .pipe(timeout(30000), takeUntil(this.end))
      .subscribe({
        next: (r) => {
          const first = !this.current;
          this.current = r;
          this.loading = false;
          this.refreshedAfterFailure = true;
          if (first) {
            this.useCurrent();
          }
          if (this.uncertain) {
            this.notice =
              'Current version reloaded. Your draft is preserved. Use current version to discard it, or review a new version before publishing.';
          }
        },
        error: () => {
          this.loading = false;
          this.error = 'Onboarding terms: unable to load the current policy. Verify configuration access and MFA.';
        },
      });
  }
  useCurrent() {
    if (this.pending || !this.current || (this.uncertain && !this.refreshedAfterFailure)) {
      return;
    }
    this.version = this.current.version || '';
    this.termsText = this.current.termsText || '';
    this.privacyText = this.current.privacyText || '';
    this.officeId = this.current.officeId || null;
    this.enabled = !!this.current.enabled;
    this.uncertain = false;
    this.preview = false;
  }
  searchOffices() {
    if (!this.canRead || this.searching || this.pending) {
      return;
    }
    this.searching = true;
    this.http
      .get<any[]>(this.base + '/offices', {
        params: new HttpParams().set('search', this.officeSearch.trim()),
        context: new HttpContext().set(BANCRO_INLINE_ERRORS, true),
      })
      .pipe(timeout(30000), takeUntil(this.end))
      .subscribe({
        next: (r) => {
          this.offices = r;
          this.searching = false;
        },
        error: () => {
          this.searching = false;
          this.error = 'Onboarding terms > Office: unable to load offices within your access.';
        },
      });
  }
  private body() {
    return {
      revision: this.current.revision,
      version: this.version,
      termsText: this.termsText.trim(),
      privacyText: this.privacyText.trim(),
      officeId: Number(this.officeId),
      enabled: this.enabled,
    };
  }
  review() {
    if (
      !this.canWrite ||
      this.pending ||
      this.loading ||
      !this.valid ||
      (this.uncertain && !this.refreshedAfterFailure)
    ) {
      return;
    }
    this.uncertain = false;
    this.reviewedBody = JSON.stringify(this.body());
    this.preview = true;
  }
  save() {
    if (!this.canWrite || !this.valid || !this.preview || this.pending || this.loading || this.uncertain) {
      return;
    }
    if (this.reviewedBody !== JSON.stringify(this.body())) {
      this.preview = false;
      this.error = 'Onboarding terms: the notice changed. Review the updated version before publishing.';
      return;
    }
    this.pending = true;
    this.error = '';
    this.notice = '';
    const body = this.body();
    this.http
      .put<any>(this.base, body, { context: new HttpContext().set(BANCRO_INLINE_ERRORS, true) })
      .pipe(timeout(30000), takeUntil(this.end))
      .subscribe({
        next: (r) => {
          this.pending = false;
          this.current = r;
          this.useCurrent();
          this.notice = r.enabled
            ? 'Onboarding terms published. Applicants must explicitly accept this version.'
            : 'Onboarding terms withdrawn from new applications. Recorded consent history is preserved.';
        },
        error: () => {
          this.pending = false;
          this.uncertain = true;
          this.refreshedAfterFailure = false;
          this.preview = false;
          this.error =
            'Onboarding terms: save could not be confirmed or the revision changed. Your draft is preserved. Reload and inspect the current version before retrying.';
        },
      });
  }
  ngOnDestroy() {
    this.end.next();
    this.end.complete();
  }
}
