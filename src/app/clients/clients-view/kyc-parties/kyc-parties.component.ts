import { Component, OnInit, OnDestroy } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { HttpClient } from '@angular/common/http';
import { ClientsService } from '../../clients.service';
@Component({
  selector: 'mifosx-kyc-parties',
  templateUrl: './kyc-parties.component.html',
  styleUrls: ['./kyc-parties.component.scss'],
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
  error = '';
  busy = false;
  loading = false;
  documentsLoading = false;
  previewLoading = false;
  success = '';
  evidenceType = 'Facial capture';
  private sequence = 0;
  constructor(
    private route: ActivatedRoute,
    private http: HttpClient,
    private clients: ClientsService,
  ) {}
  ngOnDestroy() {
    ++this.sequence;
    this.clearPreview();
  }
  private clearPreview() {
    if (this.preview) {
      URL.revokeObjectURL(this.preview);
    }
    this.preview = '';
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
    this.refresh();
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
    if (this.busy || this.loading || !Number.isInteger(this.personId) || this.personId < 1 || !this.role) {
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
        this.personId = undefined;
      }
    } catch {
      this.error = 'Unable to link this person. Check the client ID and office access.';
    } finally {
      this.busy = false;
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
      if (!['image/jpeg', 'image/png', 'image/webp'].includes(blob.type)) {
        this.error = 'Use Download to open this file type.';
        return;
      }
      this.preview = URL.createObjectURL(blob);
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
  async upload(input: HTMLInputElement) {
    const file = input.files && input.files[0];
    const party = this.selected;
    if (!file || !party || this.busy) {
      return;
    }
    this.error = '';
    this.success = '';
    const form = new FormData();
    form.append('name', this.evidenceType + ' ' + new Date().toISOString());
    form.append('file', file);
    this.busy = true;
    try {
      await this.clients.uploadClientDocument(String(party.personId), form).toPromise();
      if (this.selected === party) {
        await this.open(party);
        this.success = 'KYC evidence uploaded successfully.';
      }
    } catch {
      this.error = 'Unable to save the submitted KYC evidence.';
    } finally {
      this.busy = false;
      input.value = '';
    }
  }
}
