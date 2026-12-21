import { formErrorMessage } from 'app/core/http/request-error-message';
import { Directive, OnDestroy } from '@angular/core';
import { MatDialogRef } from '@angular/material/dialog';
import { DomSanitizer, SafeUrl } from '@angular/platform-browser';
import { Observable, Subscription } from 'rxjs';

export interface ClientImageUploadData {
  clientId: string;
  clientName: string;
}

/** Shared image selection and upload state; the server remains authoritative for permissions. */
@Directive()
export abstract class ClientImageUploadDirective implements OnDestroy {
  readonly maxBytes = 5 * 1024 * 1024;
  file: File = null;
  preview = '';
  previewUrl: SafeUrl = null;
  width = 0;
  height = 0;
  validating = false;
  saving = false;
  dragging = false;
  error = '';
  private generation = 0;
  private request: Subscription;

  constructor(
    public dialogRef: MatDialogRef<any>,
    public data: ClientImageUploadData,
    public kind: 'photo' | 'signature',
    private upload: (file: File) => Observable<any>,
    private sanitizer: DomSanitizer,
  ) {}

  get fileSize(): string {
    return this.file ? (this.file.size / 1024).toFixed(1) + ' KB' : '';
  }

  onFileSelect(event: Event): void {
    const input = event.target as HTMLInputElement;
    if (input.files?.length) {
      this.selectFiles(Array.from(input.files));
    }
    input.value = '';
  }

  onDragOver(event: DragEvent): void {
    event.preventDefault();
    if (!this.saving) {
      this.dragging = true;
    }
  }

  onDrop(event: DragEvent): void {
    event.preventDefault();
    this.dragging = false;
    if (!this.saving && event.dataTransfer?.files.length) {
      this.selectFiles(Array.from(event.dataTransfer.files));
    }
  }

  async selectFiles(files: File[]): Promise<void> {
    if (this.saving || !files.length) {
      return;
    }
    this.clear();
    const generation = this.generation;
    if (files.length !== 1) {
      this.error = 'Choose one image at a time.';
      return;
    }
    const file = files[0];
    if (!/\.(png|jpe?g)$/i.test(file.name) || (file.type && !['image/png', 'image/jpeg'].includes(file.type))) {
      this.error = 'Choose a PNG or JPEG image.';
      return;
    }
    if (!file.size) {
      this.error = 'This file is empty. Choose another image.';
      return;
    }
    if (file.size > this.maxBytes) {
      this.error = 'Choose an image smaller than 5 MB.';
      return;
    }
    this.validating = true;
    let preview = '';
    try {
      const bytes = new Uint8Array(await file.slice(0, 8).arrayBuffer());
      const png = [137, 80, 78, 71, 13, 10, 26, 10].every((n, i) => bytes[i] === n);
      const jpeg = bytes[0] === 255 && bytes[1] === 216 && bytes[2] === 255;
      if (!png && !jpeg) {
        throw new Error('format');
      }
      if ((png && !/\.png$/i.test(file.name)) || (jpeg && !/\.jpe?g$/i.test(file.name))) {
        throw new Error('format');
      }
      const mime = png ? 'image/png' : 'image/jpeg';
      if (file.type && file.type !== mime) {
        throw new Error('format');
      }
      const imageFile = file.type ? file : new File([file], file.name, { type: mime });
      preview = URL.createObjectURL(imageFile);
      const dimensions = await this.readDimensions(preview);
      if (generation !== this.generation) {
        URL.revokeObjectURL(preview);
        return;
      }
      if (dimensions.width * dimensions.height > 40000000) {
        throw new Error('dimensions');
      }
      this.file = imageFile;
      this.preview = preview;
      // Only trust the local object URL after checking the file signature and decoding the image.
      this.previewUrl = this.sanitizer.bypassSecurityTrustUrl(preview);
      this.width = dimensions.width;
      this.height = dimensions.height;
    } catch (error) {
      if (preview) {
        URL.revokeObjectURL(preview);
      }
      if (generation === this.generation) {
        this.error =
          error.message === 'dimensions'
            ? 'Choose an image with fewer than 40 million pixels.'
            : 'This image could not be read. Choose a valid PNG or JPEG file.';
      }
    } finally {
      if (generation === this.generation) {
        this.validating = false;
      }
    }
  }

  protected readDimensions(url: string): Promise<{ width: number; height: number }> {
    return new Promise((resolve, reject) => {
      const image = new Image();
      image.onload = () => resolve({ width: image.naturalWidth, height: image.naturalHeight });
      image.onerror = () => reject(new Error('image'));
      image.src = url;
    });
  }

  clear(): void {
    if (this.saving) {
      return;
    }
    this.generation++;
    if (this.preview) {
      URL.revokeObjectURL(this.preview);
    }
    this.file = null;
    this.preview = '';
    this.previewUrl = null;
    this.width = this.height = 0;
    this.validating = false;
    this.error = '';
  }

  save(): void {
    if (!this.file || this.validating || this.saving) {
      return;
    }
    this.saving = true;
    this.error = '';
    this.dialogRef.disableClose = true;
    this.request = this.upload(this.file).subscribe({
      next: () => this.dialogRef.close({ uploaded: true }),
      error: (error) => {
        this.saving = false;
        this.dialogRef.disableClose = false;
        this.error = formErrorMessage(error, 'Customers / Upload ' + this.kind) + ' Your selected image is retained.';
      },
    });
  }

  cancel(): void {
    if (!this.saving) {
      this.dialogRef.close();
    }
  }

  ngOnDestroy(): void {
    this.generation++;
    this.request?.unsubscribe();
    if (this.preview) {
      URL.revokeObjectURL(this.preview);
    }
  }
}
