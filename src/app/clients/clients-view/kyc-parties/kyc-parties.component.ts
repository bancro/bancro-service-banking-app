import { DomSanitizer, SafeResourceUrl } from '@angular/platform-browser';
import { formErrorMessage } from 'app/core/http/request-error-message';
import { Component, OnInit, OnDestroy, TemplateRef, ViewChild, ChangeDetectionStrategy } from '@angular/core';
import { MatDialog, MatDialogRef } from '@angular/material/dialog';
import { ActivatedRoute } from '@angular/router';
import { HttpClient } from '@angular/common/http';
import { Subject, of, timer } from 'rxjs';
import { catchError, switchMap, takeUntil } from 'rxjs/operators';
import { AccountPartyClient, ClientsService } from '../../clients.service';
@Component({
  selector: 'mifosx-kyc-parties',
  templateUrl: './kyc-parties.component.html',
  styleUrls: ['./kyc-parties.component.scss'],
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: false,
})
export class KycPartiesComponent implements OnInit, OnDestroy {
  owner = this.route.parent.snapshot.paramMap.get('clientId');
  model: any = { parties: [], accounts: [], roles: {} };
  accountType = 'CORPORATE';
  role = 'PROMOTER';
  personId: number;
  accountId: number = null;
  selected: any;
  documents: any[] = [];
  photo = '';
  preview = '';
  pdfPreview: SafeResourceUrl | null = null;
  error = '';
  busy = false;
  loading = false;
  documentsLoading = false;
  previewLoading = false;
  success = '';
  clientQuery = '';
  clientResults: AccountPartyClient[] = [];
  selectedClient: AccountPartyClient;
  clientSearchLoading = false;
  clientSearchOpen = false;
  clientSearchError = '';
  clientSearchHasMore = false;
  activeClientIndex = -1;
  private clientSearch$ = new Subject<string>();
  private destroy$ = new Subject<void>();
  private sequence = 0;
  @ViewChild('changeDialog') changeDialog: TemplateRef<any>;
  changeRef: MatDialogRef<any>;
  changing: any;
  changeAction = 'CHANGE_ROLE';
  changeRole = '';
  changeReason = '';
  changeError = '';
  changeUncertain = false;
  history: any[] = [];
  historyOpen = false;
  historyLoading = false;
  historyMore = false;
  historyOffset = 0;
  constructor(
    private route: ActivatedRoute,
    private http: HttpClient,
    private clients: ClientsService,
    private dialog: MatDialog,
    private sanitizer: DomSanitizer,
  ) {}
  ngOnDestroy() {
    this.destroy$.next();
    this.destroy$.complete();
    ++this.sequence;
    this.clearPreview();
    this.changeRef?.close();
  }
  private clearPreview() {
    if (this.preview) {
      URL.revokeObjectURL(this.preview);
    }
    this.preview = '';
    this.pdfPreview = null;
  }
  displayLabel(value: string): string {
    return (value || '').replace(/_/g, ' ').toLowerCase();
  }
  closeEvidence() {
    ++this.sequence;
    this.selected = undefined;
    this.documents = [];
    this.photo = '';
    this.documentsLoading = false;
    this.previewLoading = false;
    this.clearPreview();
  }
  ngOnInit() {
    this.clientSearch$
      .pipe(
        // A new keystroke cancels the previous HTTP lookup immediately, including during the debounce.
        switchMap((query) =>
          query.trim()
            ? timer(250).pipe(
                switchMap(() => this.clients.findAccountPartyClients(query)),
                catchError(() =>
                  of({
                    clients: [] as AccountPartyClient[],
                    hasMore: false,
                    error: 'Unable to search clients. Please try again.',
                  }),
                ),
              )
            : of({ clients: [] as AccountPartyClient[], hasMore: false }),
        ),
        takeUntil(this.destroy$),
      )
      .subscribe((result) => {
        this.clientResults = result.clients.filter((client) => Number(client.id) !== Number(this.owner));
        this.clientSearchHasMore = result.hasMore;
        this.clientSearchError = 'error' in result ? result.error : '';
        this.clientSearchLoading = false;
        this.activeClientIndex = -1;
      });
    this.refresh();
  }
  searchClients(query: string) {
    this.clientQuery = query;
    this.personId = undefined;
    this.selectedClient = undefined;
    this.clientResults = [];
    this.clientSearchError = '';
    this.clientSearchHasMore = false;
    this.activeClientIndex = -1;
    this.clientSearchOpen = !!query.trim();
    this.clientSearchLoading = !!query.trim();
    this.clientSearch$.next(query);
  }
  selectClient(client: AccountPartyClient) {
    if (this.busy || this.loading || Number(client.id) === Number(this.owner) || !this.clientResults.includes(client)) {
      return;
    }
    this.clientSearch$.next('');
    this.selectedClient = client;
    this.personId = client.id;
    this.clientQuery = client.displayName + ' · Client ID ' + client.id;
    this.clientSearchOpen = false;
  }
  clientSearchKeydown(event: KeyboardEvent) {
    if (event.key === 'Escape' || event.key === 'Tab') {
      this.clientSearchOpen = false;
      if (event.key === 'Escape') {
        event.preventDefault();
      }
    } else if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
      event.preventDefault();
      if (!this.clientResults.length) {
        return;
      }
      this.clientSearchOpen = true;
      const direction = event.key === 'ArrowDown' ? 1 : -1;
      this.activeClientIndex =
        this.activeClientIndex < 0
          ? direction === 1
            ? 0
            : this.clientResults.length - 1
          : (this.activeClientIndex + direction + this.clientResults.length) % this.clientResults.length;
      document.getElementById('kyc-client-option-' + this.activeClientIndex)?.scrollIntoView({ block: 'nearest' });
    } else if (event.key === 'Enter') {
      event.preventDefault();
      if (this.clientSearchOpen && this.activeClientIndex >= 0) {
        this.selectClient(this.clientResults[this.activeClientIndex]);
      }
    }
  }
  clientSearchFocusOut(event: FocusEvent) {
    if (!(event.currentTarget as HTMLElement).contains(event.relatedTarget as Node)) {
      this.clientSearchOpen = false;
    }
  }
  async refresh() {
    this.loading = true;
    this.error = '';
    try {
      this.model = await this.http.get('/bancro/kyc/' + this.owner).toPromise();
    } catch {
      this.error = 'Unable to load the KYC register. Please try again.';
    } finally {
      this.loading = false;
    }
  }
  async link() {
    if (
      this.busy ||
      this.loading ||
      !this.selectedClient ||
      this.selectedClient.id !== this.personId ||
      !Number.isInteger(this.personId) ||
      this.personId < 1 ||
      Number(this.personId) === Number(this.owner) ||
      !this.role
    ) {
      return;
    }
    if (
      ['DIRECTOR', 'SIGNATORY', 'JOINT_HOLDER', 'MINOR', 'GUARDIAN'].includes(this.role) &&
      this.selectedClient.legalForm === 'Entity'
    ) {
      this.error = 'Customers / Parties and KYC / Party role: choose an individual customer for this role.';
      return;
    }
    this.error = '';
    this.success = '';
    this.busy = true;
    try {
      await this.http
        .post('/bancro/kyc/' + this.owner, {
          accountType: this.accountType,
          role: this.role,
          accountId: this.accountId,
          personId: this.personId,
        })
        .toPromise();
      await this.refresh();
      if (!this.error) {
        this.success = 'Party linked successfully.';
        this.searchClients('');
      }
    } catch {
      this.error = 'Unable to link this person. Check the client ID and office access.';
    } finally {
      this.busy = false;
    }
  }
  reviewChange(party: any) {
    if (this.busy || this.loading || !this.model.parties.includes(party) || !party.linkId) {
      return;
    }
    this.changing = party;
    this.changeAction = Number(party.personId) === Number(this.owner) ? 'REMOVE' : 'CHANGE_ROLE';
    this.changeRole = '';
    this.changeReason = '';
    this.changeError = '';
    this.changeUncertain = false;
    this.changeRef = this.dialog.open(this.changeDialog, { width: '600px', maxWidth: 'calc(100vw - 24px)' });
  }
  cancelChange() {
    if (!this.busy) {
      this.changeRef?.close();
    }
  }
  async saveChange() {
    const party = this.changing;
    if (
      this.busy ||
      this.changeUncertain ||
      !party ||
      this.changeReason.trim().length < 5 ||
      this.changeReason.trim().length > 500 ||
      (this.changeAction === 'CHANGE_ROLE' &&
        (!this.model.roles[party.accountType]?.includes(this.changeRole) || this.changeRole === party.role))
    ) {
      return;
    }
    this.busy = true;
    this.changeRef.disableClose = true;
    this.changeError = '';
    try {
      await this.http
        .post('/bancro/kyc/' + this.owner + '/' + party.linkId + '/changes', {
          action: this.changeAction,
          expectedRole: party.role,
          expectedVersion: party.version,
          role: this.changeAction === 'CHANGE_ROLE' ? this.changeRole : null,
          reason: this.changeReason.trim(),
        })
        .toPromise();
      this.changeRef.close();
      this.closeEvidence();
      await this.refresh();
      this.success = 'Relationship updated. The previous details and your reason are retained in change history.';
      if (this.historyOpen) {
        await this.loadHistory(0);
      }
    } catch (error) {
      this.changeUncertain = !error.status || error.status >= 500;
      this.changeError = formErrorMessage(error, 'Customers / KYC / Change relationship');
    } finally {
      this.busy = false;
      this.changeRef.disableClose = false;
    }
  }
  async loadHistory(offset: number = 0) {
    if (this.historyLoading) {
      return;
    }
    this.historyOpen = true;
    this.historyLoading = true;
    try {
      const result: any = await this.http.get('/bancro/kyc/' + this.owner + '/history?offset=' + offset).toPromise();
      this.history = result.entries;
      this.historyMore = result.hasMore;
      this.historyOffset = offset;
    } catch {
      this.error = 'Unable to load relationship history. Please try again.';
    } finally {
      this.historyLoading = false;
    }
  }
  async open(party: any) {
    const seq = ++this.sequence;
    this.clearPreview();
    this.selected = party;
    this.documents = [];
    this.photo = '';
    this.error = '';
    this.documentsLoading = true;
    this.previewLoading = false;
    try {
      const documents: any = await this.clients.getClientDocuments(String(party.personId)).toPromise();
      if (seq === this.sequence) {
        this.documents = documents;
      }
    } catch {
      if (seq === this.sequence) {
        this.error = 'Unable to read submitted documents for this person.';
      }
    } finally {
      if (seq === this.sequence) {
        this.documentsLoading = false;
      }
    }
    if (seq !== this.sequence) {
      return;
    }
    try {
      const photo = await this.clients.getClientProfileImage(String(party.personId)).toPromise();
      if (seq === this.sequence) {
        this.photo = photo;
      }
    } catch {
      /* Clients may have no current profile photo. */
    }
  }
  async viewEvidence(doc: any) {
    if (!this.selected || this.previewLoading) {
      return;
    }
    const seq = this.sequence;
    this.clearPreview();
    this.error = '';
    this.previewLoading = true;
    try {
      const blob = await this.clients
        .downloadClientDocument(String(this.selected.personId), String(doc.id))
        .toPromise();
      if (seq !== this.sequence) {
        return;
      }
      if (!['image/jpeg', 'image/png', 'image/webp', 'application/pdf'].includes(blob.type)) {
        this.error = 'Use Download to open this file type.';
        return;
      }
      this.preview = URL.createObjectURL(blob);
      if (blob.type === 'application/pdf') {
        this.pdfPreview = this.sanitizer.bypassSecurityTrustResourceUrl(this.preview);
      }
    } catch {
      if (seq === this.sequence) {
        this.error = 'Unable to open this submission.';
      }
    } finally {
      if (seq === this.sequence) {
        this.previewLoading = false;
      }
    }
  }
  async download(doc: any) {
    try {
      const blob = await this.clients
        .downloadClientDocument(String(this.selected.personId), String(doc.id))
        .toPromise();
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = doc.fileName || doc.name;
      a.click();
      setTimeout(() => URL.revokeObjectURL(url), 1000);
    } catch {
      this.error = 'Unable to download this document.';
    }
  }
}
