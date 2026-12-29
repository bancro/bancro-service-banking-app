import { ComponentFixture, TestBed, waitForAsync } from '@angular/core/testing';
import { HttpTestingController } from '@angular/common/http/testing';
import { ActivatedRoute, convertToParamMap } from '@angular/router';
import { BehaviorSubject } from 'rxjs';
import { MatDialog } from '@angular/material/dialog';
import { SharedModule } from '../../../shared/shared.module';
import { DirectivesModule } from '../../../directives/directives.module';
import { AuthenticationService } from '../../../core/authentication/authentication.service';
import { DocumentsTabComponent } from './documents-tab.component';

describe('Typed customer evidence', () => {
  let fixture: ComponentFixture<DocumentsTabComponent>;
  let http: HttpTestingController;
  let params: BehaviorSubject<any>;
  const document = {
    id: 7,
    name: 'Company evidence',
    fileName: 'evidence.pdf',
    documentTypeId: 9,
    documentTypeName: 'Certificate',
    description: '',
  };
  beforeEach(waitForAsync(() => {
    params = new BehaviorSubject(convertToParamMap({ clientId: '42' }));
    TestBed.configureTestingModule({
      imports: [SharedModule, DirectivesModule],
      declarations: [DocumentsTabComponent],
      providers: [
        {
          provide: ActivatedRoute,
          useValue: { parent: { paramMap: params, snapshot: { paramMap: convertToParamMap({ clientId: '42' }) } } },
        },
        { provide: AuthenticationService, useValue: { getCredentials: () => ({ permissions: ['ALL_FUNCTIONS'] }) } },
      ],
      errorOnUnknownElements: true,
      errorOnUnknownProperties: true,
    }).compileComponents();
  }));
  function flushLoad() {
    http.expectOne('/clients/42/documents').flush([document]);
    http.expectOne('/bancro/document-types/clients/42/options').flush({ types: [{ id: 9, name: 'Certificate' }] });
    http
      .expectOne('/bancro/kyc/42/activation-checklist')
      .flush({ missing: ['Link at least one individual promoter or director'] });
  }
  async function render() {
    fixture = TestBed.createComponent(DocumentsTabComponent);
    http = TestBed.inject(HttpTestingController);
    fixture.detectChanges();
    flushLoad();
    await fixture.whenStable();
    fixture.detectChanges();
    return fixture.componentInstance;
  }
  afterEach(() => {
    TestBed.inject(MatDialog).closeAll();
    http?.verify();
  });
  it('opens the selected PDF from its row and preserves evidence links', async () => {
    const c = await render();
    const dialog = spyOn(TestBed.inject(MatDialog), 'open').and.callThrough();
    const preview = Array.from(fixture.nativeElement.querySelectorAll('button')).find((button: any) =>
      button.textContent.includes('Preview'),
    ) as HTMLButtonElement;
    expect(preview.closest('tr')).toBeTruthy();
    preview.click();
    http
      .expectOne('/clients/42/documents/7/attachment')
      .flush(new Blob(['synthetic pdf'], { type: 'application/pdf' }));
    expect(dialog).toHaveBeenCalled();
    expect(fixture.nativeElement.querySelector('a[href$="identities"]')).toBeTruthy();
    expect(c.error).toBe('');
  });
  it('clears documents and editor when navigating to another customer without a reload', async () => {
    const c = await render();
    c.open(document);
    fixture.detectChanges();
    const closed = new Promise((resolve) => c.dialogRef.afterClosed().subscribe(resolve));
    c.search = 'Company';
    params.next(convertToParamMap({ clientId: '43' }));
    expect(c.entityId).toBe('43');
    expect(c.entityDocuments).toEqual([]);
    expect(c.search).toBe('');
    http.expectOne('/clients/43/documents').flush([{ ...document, id: 8, name: 'Director evidence' }]);
    http.expectOne('/bancro/document-types/clients/43/options').flush({ types: [] });
    http.expectOne('/bancro/kyc/43/activation-checklist').flush({ missing: [] });
    await fixture.whenStable();
    fixture.detectChanges();
    expect(fixture.nativeElement.textContent).toContain('Director evidence');
    await closed;
    expect(documentQuery()).toBeNull();
  });
  it('cancels old customer reads before they can replace the new customer evidence', async () => {
    const c = await render();
    c.refresh();
    const oldDocuments = http.expectOne('/clients/42/documents');
    const oldTypes = http.expectOne('/bancro/document-types/clients/42/options');
    const oldChecklist = http.expectOne('/bancro/kyc/42/activation-checklist');
    params.next(convertToParamMap({ clientId: '43' }));
    expect(oldDocuments.cancelled).toBe(true);
    expect(oldTypes.cancelled).toBe(true);
    expect(oldChecklist.cancelled).toBe(true);
    http.expectOne('/clients/43/documents').flush([]);
    http.expectOne('/bancro/document-types/clients/43/options').flush({ types: [] });
    http.expectOne('/bancro/kyc/43/activation-checklist').flush({ missing: [] });
    expect(c.entityDocuments).toEqual([]);
  });
  it('shows document types and actual missing activation requirements', async () => {
    await render();
    expect(fixture.nativeElement.textContent).toContain('Certificate');
    expect(fixture.nativeElement.textContent).toContain('promoter or director');
  });
  it('opens the correctly titled native upload popup', async () => {
    const c = await render();
    c.open();
    fixture.detectChanges();
    await fixture.whenStable();
    expect(documentQuery().textContent).toContain('Upload Customer Documents');
    expect(documentQuery().querySelector('select')).toBeTruthy();
    c.dialogRef.close();
    http.expectNone((request) => request.method === 'POST');
  });
  function documentQuery() {
    return window.document.querySelector('.type-editor');
  }
  it('requires a type and a real file before uploading', async () => {
    const c = await render();
    c.open();
    c.form.patchValue({ name: 'Test' });
    c.save();
    expect(c.uploadError).toContain('Choose a document type');
    http.expectNone((request) => request.method === 'POST');
  });
  it('saves selected type with multipart data and suppresses double clicks', async () => {
    const c = await render();
    c.open();
    c.form.patchValue({ name: 'Evidence', documentTypeId: '9' });
    c.selectedFile = new File(['synthetic'], 'evidence.pdf');
    c.save();
    c.save();
    const request = http.expectOne('/clients/42/documents');
    expect(request.request.body.get('documentTypeId')).toBe('9');
    request.flush({ resourceId: 8 });
    await new Promise((resolve) => setTimeout(resolve, 0));
    flushLoad();
  });
  it('can classify a legacy document without replacing its file', async () => {
    const c = await render();
    c.open({ ...document, documentTypeId: null });
    c.form.patchValue({ documentTypeId: '9' });
    c.save();
    const request = http.expectOne('/clients/42/documents/7');
    expect(request.request.body.has('file')).toBe(false);
    request.flush({ resourceId: 7 });
    await new Promise((resolve) => setTimeout(resolve, 0));
    flushLoad();
  });
  it('preserves entered data after a rejected upload', async () => {
    const c = await render();
    c.open(document);
    c.save();
    http
      .expectOne('/clients/42/documents/7')
      .flush({ errors: [{ defaultUserMessage: 'Invalid evidence type' }] }, { status: 400, statusText: 'Bad Request' });
    await new Promise((resolve) => setTimeout(resolve, 0));
    expect(c.uploadError).toContain('Invalid evidence type');
    expect(c.form.controls.name.value).toBe(document.name);
  });
  it('does not retry an uncertain upload', async () => {
    const c = await render();
    c.open(document);
    c.save();
    http.expectOne('/clients/42/documents/7').flush({}, { status: 500, statusText: 'Error' });
    await new Promise((resolve) => setTimeout(resolve, 0));
    c.save();
    expect(c.uncertain).toBe(true);
    http.expectNone((request) => request.method === 'PUT');
  });
});
