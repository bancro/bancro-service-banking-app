import { Component, OnDestroy, OnInit, ChangeDetectionStrategy } from '@angular/core';
import { HttpClient, HttpContext, HttpParams } from '@angular/common/http';
import { Subject } from 'rxjs';
import { takeUntil, timeout } from 'rxjs/operators';
import { AuthenticationService } from 'app/core/authentication/authentication.service';
import { BANCRO_INLINE_ERRORS } from 'app/core/http/inline-error-context';

@Component({
  selector: 'mifosx-payment-policies',
  templateUrl: './payment-policies.component.html',
  styleUrls: ['../task-management/task-management.component.scss', './payment-policies.component.scss'],
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: false,
})
export class PaymentPoliciesComponent implements OnInit, OnDestroy {
  name = '';
  reason = '';
  maximumPerTransfer = '';
  maximumDaily = '';
  additionalMfaFrom = '';
  maximumTransfersPerDay = '0';
  transfersEnabled = true;
  decisionReason = '';
  rows: any[] = [];
  selected: any = null;
  activeVersion: number | null = null;
  activeId: string | null = null;
  enforcementEnabled = false;
  offset = 0;
  readonly limit = 10;
  total = 0;
  loading = false;
  pending = false;
  uncertain = false;
  error = '';
  notice = '';
  private readonly base = '/bancro/digital-banking/payment-policies';
  private readonly end = new Subject<void>();
  constructor(
    private http: HttpClient,
    private auth: AuthenticationService,
  ) {}
  has(permission: string) {
    const list = this.auth.getCredentials()?.permissions || [];
    return list.includes('ALL_FUNCTIONS') || list.includes(permission);
  }
  get canRead() {
    return this.has('READ_CONFIGURATION') || this.has('ALL_FUNCTIONS_READ');
  }
  get canPropose() {
    return this.canRead && this.has('UPDATE_CONFIGURATION');
  }
  get canDecide() {
    const user = Number(this.auth.getCredentials()?.userId);
    return (
      this.canRead &&
      this.has('UPDATE_CONFIGURATION_CHECKER') &&
      Number.isFinite(user) &&
      user > 0 &&
      this.selected?.state === 'PENDING' &&
      Number(this.selected.maker_id) !== user &&
      !this.uncertain
    );
  }
  get validProposal() {
    const money = (value: string) => /^\d{1,14}(\.\d{1,2})?$/.test(value);
    return (
      this.name.trim().length > 0 &&
      this.name.trim().length <= 100 &&
      this.reason.trim().length > 0 &&
      this.reason.trim().length <= 500 &&
      money(this.maximumPerTransfer) &&
      money(this.maximumDaily) &&
      money(this.additionalMfaFrom) &&
      Number(this.maximumPerTransfer) > 0 &&
      Number(this.maximumDaily) >= Number(this.maximumPerTransfer) &&
      /^\d{1,5}$/.test(this.maximumTransfersPerDay) &&
      Number(this.maximumTransfersPerDay) <= 10000 &&
      Number(this.additionalMfaFrom) <= Number(this.maximumPerTransfer) &&
      this.activeVersion !== null &&
      Number.isSafeInteger(this.activeVersion)
    );
  }
  amountPreview(value: string) {
    if (!/^\d{1,14}(\.\d{1,2})?$/.test(value)) {
      return '';
    }
    const [whole, fraction = ''] = value.split('.');
    return whole.replace(/\B(?=(\d{3})+(?!\d))/g, ',') + '.' + fraction.padEnd(2, '0');
  }
  ngOnInit() {
    this.load();
  }
  ngOnDestroy() {
    this.end.next();
    this.end.complete();
  }
  load() {
    if (this.loading || this.pending || !this.canRead) {
      return;
    }
    this.loading = true;
    this.error = '';
    this.selected = null;
    this.rows = [];
    this.http
      .get<any>(this.base, {
        params: new HttpParams().set('offset', String(this.offset)).set('limit', String(this.limit)),
        context: new HttpContext().set(BANCRO_INLINE_ERRORS, true),
      })
      .pipe(timeout(30000), takeUntil(this.end))
      .subscribe({
        next: (result) => {
          this.rows = (result.pageItems || []).map((row: any) => {
            try {
              return { ...row, policy: JSON.parse(row.policy_json) };
            } catch {
              return { ...row, policy: null };
            }
          });
          this.total = result.totalFilteredRecords || 0;
          this.activeVersion = Number(result.activeVersion);
          this.activeId = result.activeId || null;
          this.enforcementEnabled = result.enforcementEnabled === true;
          this.loading = false;
          this.uncertain = false;
        },
        error: () => {
          this.loading = false;
          this.activeVersion = null;
          this.error =
            'Payment policies > List: unable to load policies. Head-office access, configuration-read permission and current MFA are required.';
        },
      });
  }
  review(row: any) {
    if (this.pending || this.loading || this.uncertain || !row.policy) {
      return;
    }
    this.selected = row;
    this.decisionReason = '';
  }
  move(delta: number) {
    const next = this.offset + delta * this.limit;
    if (this.pending || this.loading || next < 0 || next >= this.total) {
      return;
    }
    this.offset = next;
    this.load();
  }
  propose() {
    if (!this.canPropose || !this.validProposal || this.pending || this.loading || this.uncertain) {
      return;
    }
    this.send(
      this.base,
      {
        name: this.name.trim(),
        reason: this.reason.trim(),
        baseVersion: this.activeVersion,
        transfersEnabled: this.transfersEnabled,
        maximumPerTransfer: this.maximumPerTransfer,
        maximumDaily: this.maximumDaily,
        additionalMfaFrom: this.additionalMfaFrom,
        maximumTransfersPerDay: Number(this.maximumTransfersPerDay),
      },
      'Proposal saved. Another authorized staff member must review it.',
    );
  }
  decide(decision: 'approve' | 'reject') {
    if (
      !this.canDecide ||
      this.pending ||
      this.loading ||
      !this.decisionReason.trim() ||
      this.decisionReason.trim().length > 500
    ) {
      return;
    }
    this.send(
      this.base + '/' + encodeURIComponent(this.selected.id) + '/decision',
      { decision, reason: this.decisionReason.trim() },
      decision === 'approve'
        ? 'Policy approved. Its version is now active; payment enforcement follows the configured feature setting.'
        : 'Proposal rejected. The active policy is unchanged.',
    );
  }
  private send(url: string, body: any, notice: string) {
    this.pending = true;
    this.error = '';
    this.notice = '';
    this.http
      .post(url, body, { context: new HttpContext().set(BANCRO_INLINE_ERRORS, true) })
      .pipe(timeout(30000), takeUntil(this.end))
      .subscribe({
        next: () => {
          this.pending = false;
          this.notice = notice;
          this.offset = 0;
          this.load();
        },
        error: () => {
          this.pending = false;
          this.uncertain = true;
          this.error =
            'Payment policies > Save: the outcome is not confirmed. Your entries are retained. Refresh the list and review its current version before retrying; another policy may have been approved.';
        },
      });
  }
}
