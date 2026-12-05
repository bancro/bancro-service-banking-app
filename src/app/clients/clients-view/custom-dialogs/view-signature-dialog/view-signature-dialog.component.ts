import { Component, Inject, OnInit, OnDestroy } from '@angular/core';
import { MatDialogRef, MAT_DIALOG_DATA } from '@angular/material/dialog';
import { DomSanitizer, SafeUrl } from '@angular/platform-browser';
import { Subscription } from 'rxjs';
import { ClientsService } from 'app/clients/clients.service';

@Component({
  selector: 'mifosx-view-signature-dialog',
  templateUrl: './view-signature-dialog.component.html',
  styleUrls: ['./view-signature-dialog.component.scss'],
})
export class ViewSignatureDialogComponent implements OnInit, OnDestroy {
  signatureId: number;
  signatureImage = '';
  signatureUrl: SafeUrl = null;
  loading = false;
  error = '';
  private request: Subscription;

  constructor(public dialogRef: MatDialogRef<ViewSignatureDialogComponent>, private clientsService: ClientsService,
    private sanitizer: DomSanitizer,
    @Inject(MAT_DIALOG_DATA) public data: { documents: any[]; id: string }) {
    this.signatureId = data.documents.find((document) => document.name === 'clientSignature')?.id;
  }

  ngOnInit(): void { if (this.signatureId) { this.load(); } }

  load(): void {
    this.request?.unsubscribe();
    this.loading = true;
    this.error = '';
    this.request = this.clientsService.getClientSignatureImage(this.data.id, String(this.signatureId)).subscribe({
      next: (image: Blob) => {
        if (this.signatureImage) { URL.revokeObjectURL(this.signatureImage); }
        this.signatureImage = URL.createObjectURL(image);
        // Trust only an object URL created here from the authenticated document response, never an external URL.
        this.signatureUrl = this.sanitizer.bypassSecurityTrustUrl(this.signatureImage);
        this.loading = false;
      },
      error: () => { this.loading = false; this.error = 'Unable to load the signature. Please try again.'; },
    });
  }

  ngOnDestroy(): void {
    this.request?.unsubscribe();
    if (this.signatureImage) { URL.revokeObjectURL(this.signatureImage); }
  }
}
