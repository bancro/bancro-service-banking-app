import { Component, Inject, OnInit, OnDestroy, ChangeDetectionStrategy } from '@angular/core';
import { MatDialogRef, MAT_DIALOG_DATA } from '@angular/material/dialog';
import { DomSanitizer, SafeUrl } from '@angular/platform-browser';
import { Subscription } from 'rxjs';
import { ClientsService } from 'app/clients/clients.service';

@Component({
  selector: 'mifosx-view-signature-dialog',
  templateUrl: './view-signature-dialog.component.html',
  styleUrls: ['./view-signature-dialog.component.scss'],
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: false,
})
export class ViewSignatureDialogComponent implements OnInit, OnDestroy {
  signatureId: number;
  signatureImage = '';
  signatureUrl: SafeUrl = null;
  loading = false;
  error = '';
  private request: Subscription;
  retryable = true;

  constructor(
    public dialogRef: MatDialogRef<ViewSignatureDialogComponent>,
    private clientsService: ClientsService,
    private sanitizer: DomSanitizer,
    @Inject(MAT_DIALOG_DATA) public data: { documents: any[]; id: string },
  ) {
    this.signatureId = data.documents.find((document) => document.name === 'clientSignature')?.id;
  }

  ngOnInit(): void {
    if (this.signatureId) {
      this.load();
    }
  }

  load(): void {
    this.request?.unsubscribe();
    this.loading = true;
    this.error = '';
    this.retryable = true;
    this.request = this.clientsService.getClientSignatureImage(this.data.id, String(this.signatureId)).subscribe({
      next: (image: Blob) => {
        if (!(image instanceof Blob) || !image.size) {
          this.loading = false;
          this.error = 'Customers / Signature: The saved file is empty. Replace it with a valid PNG or JPEG signature.';
          this.retryable = false;
          return;
        }
        if (this.signatureImage) {
          URL.revokeObjectURL(this.signatureImage);
        }
        this.signatureImage = URL.createObjectURL(image);
        // Trust only an object URL created here from the authenticated document response, never an external URL.
        this.signatureUrl = this.sanitizer.bypassSecurityTrustUrl(this.signatureImage);
        this.loading = false;
      },
      error: (failure) => {
        this.loading = false;
        this.retryable = ![403, 404].includes(failure?.status);
        this.error =
          failure?.status === 403
            ? 'Customers / Signature: Your role cannot read this document. Ask an administrator to review document access.'
            : failure?.status === 404
            ? 'Customers / Signature: The saved record exists, but its image file is unavailable. Ask an administrator to restore the file or replace the signature.'
            : 'Customers / Signature: Unable to load the image from document storage. Check the connection and retry; if it continues, ask an administrator to check document storage.';
      },
    });
  }

  imageFailed(): void {
    this.loading = false;
    this.retryable = false;
    this.error =
      'Customers / Signature: The saved file could not be displayed as an image. Replace it with a valid PNG or JPEG signature.';
  }

  ngOnDestroy(): void {
    this.request?.unsubscribe();
    if (this.signatureImage) {
      URL.revokeObjectURL(this.signatureImage);
    }
  }
}
