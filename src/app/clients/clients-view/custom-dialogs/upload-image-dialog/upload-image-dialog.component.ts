import { Component, Inject, ChangeDetectionStrategy } from '@angular/core';
import { MatDialogRef, MAT_DIALOG_DATA } from '@angular/material/dialog';
import { DomSanitizer } from '@angular/platform-browser';
import { ClientsService } from 'app/clients/clients.service';
import { ClientImageUploadDirective, ClientImageUploadData } from '../client-image-upload/client-image-upload';

@Component({
  selector: 'mifosx-upload-image-dialog',
  templateUrl: '../client-image-upload/client-image-upload.html',
  styleUrls: ['../client-image-upload/client-image-upload.scss'],
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: false,
})
export class UploadImageDialogComponent extends ClientImageUploadDirective {
  constructor(
    dialogRef: MatDialogRef<UploadImageDialogComponent>,
    service: ClientsService,
    sanitizer: DomSanitizer,
    @Inject(MAT_DIALOG_DATA) data: ClientImageUploadData,
  ) {
    super(dialogRef, data, 'photo', (file) => service.uploadClientProfileImage(data.clientId, file), sanitizer);
  }
}
