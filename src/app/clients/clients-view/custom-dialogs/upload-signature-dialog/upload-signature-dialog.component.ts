import { Component, Inject, ChangeDetectionStrategy } from '@angular/core';
import { MatDialogRef, MAT_DIALOG_DATA } from '@angular/material/dialog';
import { DomSanitizer } from '@angular/platform-browser';
import { ClientsService } from 'app/clients/clients.service';
import { ClientImageUploadDirective, ClientImageUploadData } from '../client-image-upload/client-image-upload';

@Component({
  selector: 'mifosx-upload-signature-dialog',
  templateUrl: '../client-image-upload/client-image-upload.html',
  styleUrls: ['../client-image-upload/client-image-upload.scss'],
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: false,
})
export class UploadSignatureDialogComponent extends ClientImageUploadDirective {
  constructor(
    dialogRef: MatDialogRef<UploadSignatureDialogComponent>,
    service: ClientsService,
    sanitizer: DomSanitizer,
    @Inject(MAT_DIALOG_DATA) data: ClientImageUploadData,
  ) {
    super(dialogRef, data, 'signature', (file) => service.uploadClientSignatureImage(data.clientId, file), sanitizer);
  }
}
