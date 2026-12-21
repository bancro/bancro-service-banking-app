import { ComponentFixture, TestBed, waitForAsync } from '@angular/core/testing';
import { MatDialogRef, MAT_DIALOG_DATA } from '@angular/material/dialog';
import { Subject } from 'rxjs';
import { SharedModule } from '../../../../shared/shared.module';
import { AuthenticationService } from '../../../../core/authentication/authentication.service';
import { ClientsService } from '../../../clients.service';
import { ViewSignatureDialogComponent } from './view-signature-dialog.component';

describe('Customer signature preview', () => {
  let fixture: ComponentFixture<ViewSignatureDialogComponent>;
  let response: Subject<Blob>;
  let fetchImage: jasmine.Spy;
  let data: any;
  const image = () =>
    new Blob(
      [
        Uint8Array.from(
          atob('iVBORw0KGgoAAAANSUhEUgAAAAIAAAABCAYAAAD0In+KAAAAEUlEQVR4nGOYavr9PxcX138AEkID3sMNC5IAAAAASUVORK5CYII='),
          (c) => c.charCodeAt(0),
        ),
      ],
      { type: 'image/png' },
    );

  beforeEach(waitForAsync(() => {
    data = { id: '17', documents: [{ id: 9, name: 'clientSignature' }] };
    response = new Subject<Blob>();
    fetchImage = jasmine.createSpy('getClientSignatureImage').and.returnValue(response);
    TestBed.configureTestingModule({
      declarations: [ViewSignatureDialogComponent],
      imports: [SharedModule],
      providers: [
        { provide: MAT_DIALOG_DATA, useValue: data },
        { provide: MatDialogRef, useValue: { close: jasmine.createSpy('close') } },
        { provide: ClientsService, useValue: { getClientSignatureImage: fetchImage } },
        { provide: AuthenticationService, useValue: { getCredentials: () => ({ permissions: ['ALL_FUNCTIONS'] }) } },
      ],
      errorOnUnknownElements: true,
      errorOnUnknownProperties: true,
    }).compileComponents();
  }));
  function create() {
    fixture = TestBed.createComponent(ViewSignatureDialogComponent);
    fixture.detectChanges();
  }
  it('loads the signature document and renders decodable image bytes', async () => {
    create();
    expect(fetchImage).toHaveBeenCalledWith('17', '9');
    expect(fixture.nativeElement.textContent).toContain('Loading signature');
    response.next(image());
    fixture.detectChanges();
    const preview: HTMLImageElement = fixture.nativeElement.querySelector('img');
    expect(preview.getAttribute('src')).toBe(fixture.componentInstance.signatureImage);
    await preview.decode();
    expect(preview.naturalWidth).toBe(2);
    expect(fixture.nativeElement.textContent).toContain('Replace signature');
  });
  it('offers upload without requesting a nonexistent signature', () => {
    data.documents = [];
    create();
    expect(fetchImage).not.toHaveBeenCalled();
    expect(fixture.nativeElement.textContent).toContain('No signature on file');
    expect(fixture.nativeElement.textContent).toContain('Upload signature');
    expect(fixture.nativeElement.textContent).not.toContain('Replace signature');
  });
  it('retains an error and retries only when requested', () => {
    create();
    response.error({ status: 500 });
    fixture.detectChanges();
    expect(fixture.nativeElement.querySelector('[role="alert"]').textContent).toContain('Unable to load');
    expect(fixture.nativeElement.querySelector('img')).toBeNull();
    response = new Subject<Blob>();
    fetchImage.and.returnValue(response);
    fixture.nativeElement.querySelector('.signature-error button').click();
    fixture.detectChanges();
    expect(fetchImage).toHaveBeenCalledTimes(2);
    expect(fixture.componentInstance.loading).toBe(true);
    response.next(image());
    fixture.detectChanges();
    expect(fixture.nativeElement.querySelector('[role="alert"]')).toBeNull();
  });
  it('releases replaced URLs and cancels the request when the dialog is destroyed', () => {
    const release = spyOn(URL, 'revokeObjectURL').and.callThrough();
    create();
    response.next(image());
    const first = fixture.componentInstance.signatureImage;
    response.next(image());
    expect(release).toHaveBeenCalledWith(first);
    const current = fixture.componentInstance.signatureImage;
    fixture.destroy();
    expect(release).toHaveBeenCalledWith(current);
    expect(response.observers.length).toBe(0);
  });
  it('identifies missing stored files instead of offering a futile retry', () => {
    create();
    response.error({ status: 404 });
    fixture.detectChanges();
    expect(fixture.nativeElement.textContent).toContain('saved record exists');
    expect(fixture.nativeElement.textContent).toContain('restore the file');
    expect(fixture.nativeElement.querySelector('.signature-error button')).toBeNull();
  });
  it('identifies missing document permission without bypassing it', () => {
    create();
    response.error({ status: 403 });
    fixture.detectChanges();
    expect(fixture.nativeElement.textContent).toContain('role cannot read');
    expect(fetchImage).toHaveBeenCalledTimes(1);
  });
  it('rejects empty files and handles failed image decoding explicitly', () => {
    create();
    response.next(new Blob());
    fixture.detectChanges();
    expect(fixture.nativeElement.textContent).toContain('saved file is empty');
    expect(fixture.nativeElement.querySelector('img')).toBeNull();
    fixture.componentInstance.imageFailed();
    fixture.detectChanges();
    expect(fixture.nativeElement.textContent).toContain('could not be displayed as an image');
  });
});
