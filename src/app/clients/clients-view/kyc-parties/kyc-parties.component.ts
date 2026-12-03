import { Component, OnInit, OnDestroy } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { HttpClient } from '@angular/common/http';

import { ClientsService } from '../../clients.service';

@Component({selector: 'bancro-kyc-parties', templateUrl: './kyc-parties.component.html'})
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
  ngOnDestroy() { this.clearPreview(); }
  private clearPreview() { if (this.preview) URL.revokeObjectURL(this.preview); this.preview = ''; }
  error = '';
  busy = false;
  evidenceType = 'Facial capture';
  private sequence = 0;
  constructor(private route: ActivatedRoute, private http: HttpClient, private clients: ClientsService) {}
  ngOnInit() { this.refresh(); }
  async refresh() {
    try { this.model = await this.http.get('/bancro/kyc/' + this.owner).toPromise(); }
    catch { this.error = 'Unable to load the KYC register.'; }
  }
  async link() {
    this.error = ''; this.busy = true;
    try {
      await this.http.post('/bancro/kyc/' + this.owner, {
        accountType: this.accountType, role: this.role, accountId: this.accountId, personId: this.personId
      }).toPromise();
      await this.refresh();
    } catch { this.error = 'Unable to link this person. Check the client ID and office access.'; }
    finally { this.busy = false; }
  }
  async open(party: any) {
    const seq = ++this.sequence;
    this.clearPreview(); this.selected = party; this.documents = []; this.photo = ''; this.error = '';
    try {
      const documents: any = await this.clients.getClientDocuments(String(party.personId)).toPromise();
      if (seq === this.sequence) this.documents = documents;
    } catch { if (seq === this.sequence) this.error = 'Unable to read submitted documents for this person.'; }
    try {
      const photo = await this.clients.getClientProfileImage(String(party.personId)).toPromise();
      if (seq === this.sequence) this.photo = photo;
    } catch { /* Clients may have no current profile photo. */ }
  }
  async viewEvidence(doc: any) {
    const seq = this.sequence; this.clearPreview();
    try {
      const blob = await this.clients.downloadClientDocument(String(this.selected.personId), String(doc.id)).toPromise();
      if (seq !== this.sequence) return;
      if (!['image/jpeg','image/png','image/webp'].includes(blob.type)) {
        this.error='Use Download to open this file type.'; return;
      }
      this.preview=URL.createObjectURL(blob);
    } catch { this.error='Unable to open this submission.'; }
  }
  async download(doc: any) {
    try {
      const blob = await this.clients.downloadClientDocument(String(this.selected.personId), String(doc.id)).toPromise();
      const url = URL.createObjectURL(blob); const a = document.createElement('a');
      a.href = url; a.download = doc.fileName || doc.name; a.click(); setTimeout(() => URL.revokeObjectURL(url), 1000);
    } catch { this.error = 'Unable to download this document.'; }
  }
  async upload(input: HTMLInputElement) {
    const file = input.files && input.files[0]; const party = this.selected;
    if (!file || !party) return;
    const form = new FormData();
    form.append('name', this.evidenceType + ' ' + new Date().toISOString());
    form.append('file', file); this.busy = true;
    try {
      await this.clients.uploadClientDocument(String(party.personId), form).toPromise();
      if (this.selected === party) await this.open(party);
    } catch { this.error = 'Unable to save the submitted KYC evidence.'; }
    finally { this.busy = false; input.value = ''; }
  }
}
