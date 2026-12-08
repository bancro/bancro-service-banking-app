import { Component, EventEmitter, Input, OnDestroy, OnInit, Output, TemplateRef, ViewChild } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { MatDialog, MatDialogRef } from '@angular/material/dialog';
import { Subject, of, timer } from 'rxjs';
import { catchError, switchMap, takeUntil, timeout } from 'rxjs/operators';
import { AuthenticationService } from 'app/core/authentication/authentication.service';
import { AccountPartyClient, ClientsService } from 'app/clients/clients.service';

@Component({
  selector: 'mifosx-joint-mandate',
  templateUrl: './joint-mandate.component.html',
  styleUrls: ['./joint-mandate.component.scss'],
})
export class JointMandateComponent implements OnInit, OnDestroy {
  @Input() accountId: number;
  @Output() changed = new EventEmitter<void>();
  @ViewChild('reviewDialog') reviewTemplate: TemplateRef<any>;
  model: any;
  busy = false;
  uncertain = false;
  error = '';
  notice = '';
  jointName = '';
  primaryHolderId: number;
  holders: any[] = [];
  rule = 'ALL';
  required = 2;
  reason = '';
  documentIds: number[] = [];
  query = '';
  results: AccountPartyClient[] = [];
  searchBusy = false;
  searchMore = false;
  searchError = '';
  selectedClient: AccountPartyClient;
  logins: any[] = [];
  selectedUser: number;
  review: any;
  reviewMode: 'propose' | 'approve' | 'reject' | 'freeze';
  reviewNote = '';
  documentsReviewed = false;
  private ref: MatDialogRef<any>;
  private destroyed = new Subject<void>();
  private searches = new Subject<string>();
  private lookupSequence = 0;
  private alive = true;

  constructor(
    private http: HttpClient,
    private clients: ClientsService,
    private auth: AuthenticationService,
    private dialog: MatDialog,
  ) {}
  get base(): string {
    return '/bancro/joint-accounts/' + this.accountId;
  }
  permitted(permission: string): boolean {
    const permissions = this.auth.getCredentials()?.permissions || [];
    return permissions.includes('ALL_FUNCTIONS') || permissions.includes(permission);
  }
  get pending(): boolean {
    return this.model?.proposals?.some((item: any) => item.status === 'PENDING');
  }
  get locked(): boolean {
    return this.busy || this.uncertain || !!this.review;
  }
  get approvalCount(): number {
    return this.rule === 'ALL' ? this.holders.length : this.rule === 'ANY' ? 1 : Number(this.required);
  }
  get valid(): boolean {
    return (
      !!this.model &&
      !!this.jointName.trim() &&
      this.jointName.trim().length <= 150 &&
      this.holders.length >= 2 &&
      this.holders.length <= 10 &&
      this.holders.some((h) => h.clientId === Number(this.model.ownerId)) &&
      this.holders.some((h) => h.clientId === this.primaryHolderId) &&
      Number.isInteger(this.approvalCount) &&
      this.approvalCount >= 1 &&
      this.approvalCount <= this.holders.length &&
      this.reason.trim().length >= 5 &&
      this.reason.trim().length <= 500 &&
      (this.model.revision < 0 || this.documentIds.length > 0)
    );
  }
  ngOnInit(): void {
    this.searches
      .pipe(
        switchMap((query) =>
          query.trim()
            ? timer(250).pipe(
                switchMap(() => this.clients.findAccountPartyClients(query)),
                catchError(() => of({ clients: [], hasMore: false, error: 'Customer search failed. Try again.' })),
              )
            : of({ clients: [], hasMore: false }),
        ),
        takeUntil(this.destroyed),
      )
      .subscribe((result: { clients: AccountPartyClient[]; hasMore: boolean; error?: string }) => {
        this.results = result.clients;
        this.searchMore = result.hasMore;
        this.searchError = result.error || '';
        this.searchBusy = false;
      });
    this.refresh();
  }
  ngOnDestroy(): void {
    this.alive = false;
    this.destroyed.next();
    this.destroyed.complete();
    this.ref?.close();
  }
  private async read(): Promise<any> {
    return this.http
      .skipErrorHandler()
      .get<any>(this.base + '/setup')
      .pipe(timeout(30000), takeUntil(this.destroyed))
      .toPromise();
  }
  private accept(model: any, reset: boolean): void {
    if (!model || Number(model.id) !== this.accountId || !Array.isArray(model.proposals)) {
      throw new Error('Unexpected account response');
    }
    this.model = model;
    if (reset) {
      ++this.lookupSequence;
      this.searches.next('');
      this.query = '';
      this.selectedClient = undefined;
      this.selectedUser = undefined;
      this.logins = [];
      this.searchError = '';
      this.jointName = model.mandate?.joint_name || '';
      this.primaryHolderId = Number(model.mandate?.primary_holder_id || model.ownerId);
      this.holders = (model.holders || []).map((h: any) => ({
        clientId: Number(h.holder_id),
        userId: Number(h.user_id),
        name: h.name || 'Client ' + h.holder_id,
        username: h.username || 'User ' + h.user_id,
      }));
      this.required = Number(model.mandate?.required_approvals || 2);
      this.rule =
        this.required === 1 ? 'ANY' : this.required === this.holders.length || !this.holders.length ? 'ALL' : 'CUSTOM';
      this.reason = '';
      this.documentIds = [];
    }
  }
  async refresh(): Promise<void> {
    if (this.busy || this.review) {
      return;
    }
    this.busy = true;
    this.error = '';
    try {
      const model = await this.read();
      const changed = !!this.model && Number(model?.revision) !== Number(this.model.revision);
      this.accept(model, !this.model || changed);
      if (changed) {
        this.notice =
          'Another administrator changed the approved mandate. Your draft has been reset to the current holders and approval rule; review it before submitting.';
      }
      this.uncertain = false;
    } catch {
      if (this.alive) {
        this.error = 'Unable to refresh the mandate. No new action has been submitted.';
      }
    } finally {
      this.busy = false;
    }
  }
  search(query: string): void {
    if (this.locked) {
      return;
    }
    ++this.lookupSequence;
    this.query = query;
    this.results = [];
    this.logins = [];
    this.selectedClient = undefined;
    this.selectedUser = undefined;
    this.searchError = '';
    this.searchBusy = !!query.trim();
    this.searches.next(query);
  }
  async select(client: AccountPartyClient): Promise<void> {
    if (this.locked || !this.results.includes(client)) {
      return;
    }
    const sequence = ++this.lookupSequence;
    this.searches.next('');
    this.selectedClient = client;
    this.query = client.displayName + ' · Client ID ' + client.id;
    this.searchBusy = true;
    this.searchError = '';
    this.logins = [];
    this.selectedUser = undefined;
    try {
      const response = await this.http
        .skipErrorHandler()
        .get<any[]>(this.base + '/holder-logins/' + client.id)
        .pipe(timeout(30000), takeUntil(this.destroyed))
        .toPromise();
      if (sequence === this.lookupSequence && this.alive) {
        this.logins = response || [];
        if (this.logins.length === 1) {
          this.selectedUser = Number(this.logins[0].userId);
        }
      }
    } catch {
      if (sequence === this.lookupSequence && this.alive) {
        this.searchError = 'Unable to load eligible signatory logins.';
      }
    } finally {
      if (sequence === this.lookupSequence) {
        this.searchBusy = false;
      }
    }
  }
  addHolder(): void {
    if (this.locked || !this.permitted('CREATE_JOINTMANDATE') || this.holders.length >= 10) {
      return;
    }
    const login = this.logins.find(
      (item) => Number(item.userId) === this.selectedUser && Number(item.clientId) === this.selectedClient?.id,
    );
    if (
      !login ||
      this.holders.some((h) => h.clientId === Number(login.clientId) || h.userId === Number(login.userId))
    ) {
      this.searchError = 'Choose a different holder and their own eligible login.';
      return;
    }
    this.holders = [
      ...this.holders,
      { clientId: Number(login.clientId), userId: Number(login.userId), name: login.name, username: login.username },
    ];
    this.search('');
  }
  removeHolder(holder: any): void {
    if (!this.locked && this.permitted('CREATE_JOINTMANDATE')) {
      this.holders = this.holders.filter((h) => h !== holder);
    }
  }
  chooseDocument(id: number, selected: boolean): void {
    if (this.locked || !this.model?.documents.some((document: any) => document.id === id)) {
      return;
    }
    this.documentIds = selected
      ? [...new Set([...this.documentIds, id])]
      : this.documentIds.filter((value) => value !== id);
  }
  canDecide(proposal: any): boolean {
    return (
      this.permitted('APPROVE_JOINTMANDATE') &&
      proposal?.status === 'PENDING' &&
      Number(proposal.maker_id) !== Number(this.auth.getCredentials()?.userId)
    );
  }
  open(template: TemplateRef<any>, mode: 'propose' | 'approve' | 'reject' | 'freeze', proposal?: any): void {
    if (this.locked) {
      return;
    }
    if (mode === 'propose' && (!this.valid || this.pending || !this.permitted('CREATE_JOINTMANDATE'))) {
      this.error =
        'Complete the account name, distinct holders, primary holder, approval rule, reason and required documents.';
      return;
    }
    if (
      (mode === 'approve' || mode === 'reject') &&
      (!this.model.proposals.includes(proposal) || !this.canDecide(proposal))
    ) {
      return;
    }
    if (mode === 'freeze' && (!this.permitted('CREATE_JOINTMANDATE') || !this.model?.mandate?.account_id)) {
      return;
    }
    this.reviewMode = mode;
    this.reviewNote = '';
    this.documentsReviewed = false;
    this.review =
      mode === 'propose'
        ? {
            jointName: this.jointName.trim(),
            primaryHolderId: this.primaryHolderId,
            requiredApprovals: this.approvalCount,
            holders: this.holders.map((h) => ({ clientId: h.clientId, userId: h.userId })),
            expectedRevision: this.model.revision,
            reason: this.reason.trim(),
            documentIds: [...this.documentIds],
          }
        : proposal || {};
    this.ref = this.dialog.open(template, { width: '680px', maxWidth: 'calc(100vw - 32px)', disableClose: false });
    this.ref
      .afterClosed()
      .pipe(takeUntil(this.destroyed))
      .subscribe(() => {
        this.review = null;
        this.ref = undefined;
      });
  }
  cancelReview(): void {
    if (!this.busy) {
      this.ref?.close();
    }
  }
  async confirm(): Promise<void> {
    if (this.busy || this.uncertain || !this.review) {
      return;
    }
    const mode = this.reviewMode,
      snapshot = this.review;
    if (['approve', 'reject'].includes(mode) && !this.canDecide(snapshot)) {
      return;
    }
    if (['propose', 'freeze'].includes(mode) && !this.permitted('CREATE_JOINTMANDATE')) {
      return;
    }
    if (mode !== 'propose' && (this.reviewNote.trim().length < 5 || this.reviewNote.trim().length > 500)) {
      return;
    }
    if (mode === 'approve' && !this.documentsReviewed) {
      return;
    }
    this.busy = true;
    this.error = '';
    this.notice = '';
    this.ref.disableClose = true;
    const path =
      mode === 'propose'
        ? '/mandate-proposals'
        : mode === 'freeze'
        ? '/freeze'
        : '/mandate-proposals/' + snapshot.id + '/decision';
    const body =
      mode === 'propose'
        ? snapshot
        : mode === 'freeze'
        ? { reason: this.reviewNote.trim() }
        : {
            decision: mode === 'approve' ? 'APPROVED' : 'REJECTED',
            note: this.reviewNote.trim(),
            documentsReviewed: this.documentsReviewed,
          };
    try {
      const result = await this.http
        .skipErrorHandler()
        .post<any>(this.base + path, body)
        .pipe(timeout(30000), takeUntil(this.destroyed))
        .toPromise();
      const expected = mode === 'propose' ? 'PENDING' : mode === 'approve' ? 'APPROVED' : 'REJECTED';
      if (
        Number(result?.accountId) !== this.accountId ||
        (mode === 'freeze'
          ? result.frozen !== true
          : result.status !== expected || !result.id || (mode !== 'propose' && result.id !== snapshot.id))
      ) {
        throw new Error('Unconfirmed response');
      }
      this.accept(await this.read(), true);
      this.notice =
        mode === 'propose'
          ? 'Submitted for a different administrator to review. The mandate is not yet changed.'
          : mode === 'freeze'
          ? 'Withdrawals frozen pending independent mandate and document review.'
          : 'Mandate request ' + expected.toLowerCase() + '.';
      this.ref?.close();
      this.changed.emit();
    } catch (error) {
      this.uncertain = !error.status || error.status >= 500;
      this.error = this.uncertain
        ? 'Outcome is not confirmed. Close this review and refresh status before any retry.'
        : error.error?.message ||
          error.error?.defaultUserMessage ||
          'The request was rejected. Review the current holder status, documents and permissions.';
    } finally {
      this.busy = false;
      if (this.ref) {
        this.ref.disableClose = false;
      }
    }
  }
}
