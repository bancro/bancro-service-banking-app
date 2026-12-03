import { Component, OnDestroy, OnInit } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { ActivatedRoute } from '@angular/router';
import { forkJoin, Observable, Subject } from 'rxjs';
import { finalize, takeUntil, timeout } from 'rxjs/operators';

@Component({
  selector: 'mifosx-joint-withdrawals',
  templateUrl: './joint-withdrawals.component.html',
  styleUrls: ['./joint-withdrawals.component.scss'],
})
export class JointWithdrawalsComponent implements OnInit, OnDestroy {
  accountId = Number(this.route.parent.snapshot.paramMap.get('savingAccountId'));
  account: any;
  items: any[] = [];
  selected: any;
  total = 0;
  offset = 0;
  busy = false;
  error = '';
  message = '';
  user1: number;
  user2: number;
  amount: number;
  narration = '';
  reviewed = false;
  cancelReason = '';
  retryKey = this.newKey();
  private destroyed$ = new Subject<void>();

  constructor(
    private http: HttpClient,
    private route: ActivatedRoute,
  ) {}
  ngOnInit() {
    this.refresh();
  }
  ngOnDestroy() {
    this.destroyed$.next();
    this.destroyed$.complete();
  }
  label(value: string): string {
    return (value || '').replace(/_/g, ' ').toLowerCase();
  }
  get candidates(): any[] {
    return (this.account?.candidates || []).filter((c: any) => c.userId);
  }
  get mandateValid(): boolean {
    const first = this.candidates.find((c) => c.userId === this.user1);
    const second = this.candidates.find((c) => c.userId === this.user2);
    return !!first && !!second && first.userId !== second.userId && first.clientId !== second.clientId;
  }
  get approvalUrl(): string {
    return this.selected
      ? location.origin + location.pathname + '#/joint-withdrawals/' + this.selected.id + '/approve'
      : '';
  }
  get pending(): boolean {
    return ['PENDING_EVIDENCE', 'PENDING_APPROVAL', 'APPROVED'].includes(this.selected?.status);
  }
  private newKey(): string {
    return Array.from(crypto.getRandomValues(new Uint8Array(16)), (b) => b.toString(16).padStart(2, '0')).join('');
  }
  private fail(error: any) {
    this.error =
      error.error?.message ||
      error.error?.defaultUserMessage ||
      error.error?.errors?.[0]?.defaultUserMessage ||
      'We could not complete that action. Refresh the request and try again.';
  }
  private run(work: Observable<any>, done: (value: any) => void) {
    if (this.busy) {
      return;
    }
    this.busy = true;
    this.error = '';
    this.message = '';
    work
      .pipe(
        timeout(30000),
        takeUntil(this.destroyed$),
        finalize(() => (this.busy = false)),
      )
      .subscribe({ next: done, error: (error) => this.fail(error) });
  }
  refresh() {
    const base = '/bancro/joint-accounts/' + this.accountId;
    this.run(
      forkJoin([
        this.http.skipErrorHandler().get(base),
        this.http.skipErrorHandler().get(base + '/withdrawals?offset=' + this.offset + '&limit=25'),
      ]),
      (result) => {
        this.account = result[0];
        this.items = result[1].items;
        this.total = result[1].total;
        if (this.selected) {
          this.selected = this.items.find((r) => r.id === this.selected.id) || this.selected;
        }
        this.reviewed = false;
      },
    );
  }
  configure() {
    if (!this.mandateValid) {
      return;
    }
    const first = this.candidates.find((c) => c.userId === this.user1),
      second = this.candidates.find((c) => c.userId === this.user2);
    this.run(
      this.http.skipErrorHandler().put('/bancro/joint-accounts/' + this.accountId + '/mandate', {
        holder1Id: first.clientId,
        user1Id: first.userId,
        holder2Id: second.clientId,
        user2Id: second.userId,
      }),
      (result) => {
        this.account.mandate = result;
        this.message = 'The both-signatories mandate is active.';
      },
    );
  }
  create() {
    if (!this.amount || this.amount <= 0 || !this.account?.mandate) {
      return;
    }
    this.run(
      this.http.skipErrorHandler().post('/bancro/joint-accounts/' + this.accountId + '/withdrawals', {
        amount: this.amount,
        narration: this.narration,
        idempotencyKey: this.retryKey,
      }),
      (result) => {
        this.selected = result;
        this.reviewed = false;
        this.items = [result, ...this.items.filter((r) => r.id !== result.id)];
        this.retryKey = this.newKey();
        this.amount = undefined;
        this.narration = '';
        this.message =
          'Request created. Share the approval link with each signatory. Each must upload evidence and approve.';
      },
    );
  }
  open(item: any) {
    this.run(this.http.skipErrorHandler().get('/bancro/joint-accounts/withdrawals/' + item.id), (result) => {
      this.selected = result;
      this.reviewed = false;
      this.cancelReason = '';
    });
  }
  execute() {
    if (!this.reviewed || this.selected?.status !== 'APPROVED') {
      return;
    }
    this.run(
      this.http.skipErrorHandler().post('/bancro/joint-accounts/withdrawals/' + this.selected.id + '/execute', {
        evidenceReviewed: this.reviewed,
      }),
      (result) => {
        this.selected = result;
        this.message = 'Withdrawal posted once. Native transaction: ' + result.transaction_id;
      },
    );
  }
  cancel() {
    if (!this.cancelReason.trim() || !this.pending) {
      return;
    }
    this.run(
      this.http.skipErrorHandler().post('/bancro/joint-accounts/withdrawals/' + this.selected.id + '/cancel', {
        note: this.cancelReason.trim(),
      }),
      (result) => {
        this.selected = result;
        this.message = 'Withdrawal request cancelled.';
      },
    );
  }
  download(signatory: any) {
    this.run(
      this.http
        .skipErrorHandler()
        .get('/bancro/joint-accounts/withdrawals/' + this.selected.id + '/evidence/' + signatory.clientId, {
          responseType: 'blob',
        }),
      (blob) => {
        const url = URL.createObjectURL(blob),
          link = document.createElement('a');
        link.href = url;
        link.download = signatory.evidenceName || 'withdrawal-evidence';
        link.click();
        setTimeout(() => URL.revokeObjectURL(url), 1000);
      },
    );
  }
  async copyLink() {
    try {
      await navigator.clipboard.writeText(this.approvalUrl);
      this.message = 'Approval link copied.';
    } catch (_) {
      this.message = 'Select the approval link and copy it manually.';
    }
  }
  page(delta: number) {
    this.offset = Math.max(0, this.offset + delta * 25);
    this.refresh();
  }
}
