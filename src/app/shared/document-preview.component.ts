import { Component, Inject, OnDestroy } from '@angular/core';
import { MAT_DIALOG_DATA, MatDialogRef } from '@angular/material/dialog';
import { DomSanitizer, SafeResourceUrl } from '@angular/platform-browser';

@Component({
  selector: 'mifosx-document-preview',
  standalone: true,
  template: `<section class="preview">
    <header>
      <h2>{{ data.title || 'Document preview' }}</h2>
      <button type="button" (click)="dialog.close()" aria-label="Close preview">Close</button>
    </header>
    @if (pdf) { <iframe [src]="pdf" title="PDF document preview"></iframe> } @else if (image) {
    <img [src]="image" alt="Customer evidence preview" /> } @else {
    <p>This file type cannot be previewed. Use Download to open it in a compatible application.</p>
    }
  </section>`,
  styles: [
    `
      .preview {
        padding: 24px;
        color: #252238;
      }
      header {
        display: flex;
        justify-content: space-between;
        align-items: center;
        gap: 16px;
        margin-bottom: 20px;
      }
      h2 {
        margin: 0;
        font: 600 20px sans-serif;
      }
      button {
        border: 1px solid #dedbe9;
        background: #fff;
        border-radius: 8px;
        padding: 10px 18px;
        cursor: pointer;
      }
      img {
        display: block;
        max-width: 100%;
        max-height: 70vh;
        object-fit: contain;
        margin: auto;
      }
      iframe {
        width: 100%;
        height: 70vh;
        border: 0;
      }
    `,
  ],
})
export class DocumentPreviewComponent implements OnDestroy {
  image: any;
  pdf: SafeResourceUrl | null = null;
  private objectUrl = '';
  constructor(
    @Inject(MAT_DIALOG_DATA) public data: any,
    public dialog: MatDialogRef<DocumentPreviewComponent>,
    sanitizer: DomSanitizer,
  ) {
    if (data.blob && ['application/pdf', 'image/png', 'image/jpeg', 'image/webp'].includes(data.blob.type)) {
      this.objectUrl = URL.createObjectURL(data.blob);
      if (data.blob.type === 'application/pdf') {
        this.pdf = sanitizer.bypassSecurityTrustResourceUrl(this.objectUrl);
      } else {
        this.image = this.objectUrl;
      }
    } else if (data.image) {
      this.image = data.image;
    }
  }
  ngOnDestroy(): void {
    if (this.objectUrl) {
      URL.revokeObjectURL(this.objectUrl);
    }
  }
}
