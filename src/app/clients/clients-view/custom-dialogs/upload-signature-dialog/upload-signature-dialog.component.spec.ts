import { ComponentFixture, TestBed, waitForAsync } from '@angular/core/testing';
import { MatDialogRef, MAT_DIALOG_DATA } from '@angular/material/dialog';
import { Subject } from 'rxjs';
import { SharedModule } from '../../../../shared/shared.module';
import { ClientsService } from '../../../clients.service';
import { UploadSignatureDialogComponent } from './upload-signature-dialog.component';

describe('Native signature upload', () => {
  let fixture: ComponentFixture<UploadSignatureDialogComponent>;
  let response: Subject<any>;
  let upload: jasmine.Spy;
  let close: jasmine.Spy;
  const png = () =>
    new File(
      [
        Uint8Array.from(
          atob('iVBORw0KGgoAAAANSUhEUgAAAAIAAAABCAYAAAD0In+KAAAAEUlEQVR4nGOYavr9PxcX138AEkID3sMNC5IAAAAASUVORK5CYII='),
          (c) => c.charCodeAt(0),
        ),
      ],
      'client.png',
      { type: 'image/png' },
    );
  beforeEach(waitForAsync(() => {
    response = new Subject<any>();
    upload = jasmine.createSpy('upload').and.returnValue(response);
    close = jasmine.createSpy('close');
    TestBed.configureTestingModule({
      declarations: [UploadSignatureDialogComponent],
      imports: [SharedModule],
      providers: [
        { provide: MatDialogRef, useValue: { close, disableClose: false } },
        { provide: MAT_DIALOG_DATA, useValue: { clientId: '17', clientName: 'Ada Okafor' } },
        { provide: ClientsService, useValue: { uploadClientSignatureImage: upload } },
      ],
      errorOnUnknownElements: true,
      errorOnUnknownProperties: true,
    }).compileComponents();
  }));
  beforeEach(() => {
    fixture = TestBed.createComponent(UploadSignatureDialogComponent);
    fixture.detectChanges();
  });
  it('starts with a labelled native picker, icon actions and a disabled upload', () => {
    const page: HTMLElement = fixture.nativeElement;
    expect(page.textContent).toContain('Ada Okafor');
    expect(page.querySelector('input[type="file"]').getAttribute('accept')).toContain('image/png');
    expect(page.querySelector('mat-form-field')).toBeNull();
    expect(Array.from(page.querySelectorAll('button')).every((button) => !!button.querySelector('svg use'))).toBe(true);
    expect((page.querySelector('.upload-footer .bc-button-primary') as HTMLButtonElement).disabled).toBe(true);
  });
  it('decodes a valid image and shows its name, dimensions and preview', async () => {
    await fixture.componentInstance.selectFiles([png()]);
    fixture.detectChanges();
    expect(fixture.componentInstance.width).toBe(2);
    expect(fixture.componentInstance.height).toBe(1);
    expect(fixture.nativeElement.querySelector('.preview-file').textContent).toContain('client.png');
    const preview: HTMLImageElement = fixture.nativeElement.querySelector('img');
    expect(preview.getAttribute('src')).toBe(fixture.componentInstance.preview);
    await preview.decode();
    expect(preview.naturalWidth).toBe(2);
    expect(preview.naturalHeight).toBe(1);
    expect(fixture.componentInstance.error).toBe('');
  });
  it('rejects empty, unsupported, corrupted and oversized images', async () => {
    for (const file of [
      new File([], 'empty.png', { type: 'image/png' }),
      new File(['x'], 'script.svg', { type: 'image/svg+xml' }),
      new File(['not a PNG'], 'fake.png', { type: 'image/png' }),
      new File([new Uint8Array(5 * 1024 * 1024 + 1)], 'large.png', { type: 'image/png' }),
    ]) {
      await fixture.componentInstance.selectFiles([file]);
      expect(fixture.componentInstance.file).toBeNull();
      expect(fixture.componentInstance.error.length).toBeGreaterThan(0);
    }
    expect(upload).not.toHaveBeenCalled();
  });
  it('rejects multiple dropped files instead of silently selecting one', async () => {
    await fixture.componentInstance.selectFiles([png(), png()]);
    expect(fixture.componentInstance.error).toContain('one image');
    expect(fixture.componentInstance.file).toBeNull();
  });
  it('keeps the previous choice when the file picker is cancelled', async () => {
    await fixture.componentInstance.selectFiles([png()]);
    const selected = fixture.componentInstance.file;
    fixture.componentInstance.onFileSelect({ target: { files: [], value: '' } } as any);
    expect(fixture.componentInstance.file).toBe(selected);
  });
  it('releases the preview and disables saving when removed', async () => {
    await fixture.componentInstance.selectFiles([png()]);
    const url = fixture.componentInstance.preview;
    const release = spyOn(URL, 'revokeObjectURL').and.callThrough();
    fixture.componentInstance.clear();
    fixture.componentInstance.save();
    expect(release).toHaveBeenCalledWith(url);
    expect(upload).not.toHaveBeenCalled();
  });
  it('prevents duplicate saves and closing during upload, then closes only after success', async () => {
    await fixture.componentInstance.selectFiles([png()]);
    fixture.componentInstance.save();
    fixture.componentInstance.save();
    fixture.componentInstance.cancel();
    expect(upload.calls.count()).toBe(1);
    expect(close).not.toHaveBeenCalled();
    expect(fixture.componentInstance.dialogRef.disableClose).toBe(true);
    response.next({ resourceId: 1 });
    expect(close).toHaveBeenCalledWith({ uploaded: true });
  });
  it('retains the selected file after failure and permits retry', async () => {
    await fixture.componentInstance.selectFiles([png()]);
    const selected = fixture.componentInstance.file;
    fixture.componentInstance.save();
    response.error({ status: 500 });
    fixture.detectChanges();
    expect(fixture.componentInstance.file).toBe(selected);
    expect(close).not.toHaveBeenCalled();
    expect(fixture.componentInstance.error).toContain('selected image is retained');
    expect(fixture.componentInstance.dialogRef.disableClose).toBe(false);
    upload.and.returnValue(new Subject());
    fixture.componentInstance.save();
    expect(upload.calls.count()).toBe(2);
  });
  it('does not let an older decode overwrite a newer selection', async () => {
    let finishOld: (value: any) => void;
    const decode = spyOn<any>(fixture.componentInstance, 'readDimensions').and.callFake(
      () => new Promise((resolve) => (finishOld = resolve)),
    );
    const old = fixture.componentInstance.selectFiles([png()]);
    while (!finishOld) {
      await new Promise((resolve) => setTimeout(resolve, 0));
    }
    decode.and.returnValue(Promise.resolve({ width: 3, height: 2 }));
    await fixture.componentInstance.selectFiles([new File([png()], 'new.png', { type: 'image/png' })]);
    finishOld({ width: 1, height: 1 });
    await old;
    expect(fixture.componentInstance.file.name).toBe('new.png');
    expect(fixture.componentInstance.width).toBe(3);
  });
});
