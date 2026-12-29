import { ComponentFixture, TestBed, waitForAsync } from '@angular/core/testing';
import { HttpTestingController } from '@angular/common/http/testing';
import { ActivatedRoute, convertToParamMap } from '@angular/router';
import { MatDialog } from '@angular/material/dialog';
import { of } from 'rxjs';
import { SharedModule } from '../../../shared/shared.module';
import { DirectivesModule } from '../../../directives/directives.module';
import { AuthenticationService } from '../../../core/authentication/authentication.service';
import { IdentitiesTabComponent } from './identities-tab.component';

describe('Customer identifier lifecycle', () => {
  let fixture: ComponentFixture<IdentitiesTabComponent>;
  let http: HttpTestingController;
  let permissions: string[];
  const row = {
    id: 7,
    documentType: { id: 9, name: 'Company registration' },
    documentKey: 'RC123',
    description: 'Company identity',
    status: 'clientIdentifierStatusType.active',
    documents: [{ id: 4, name: 'Certificate', parentEntityId: 7 }],
  };
  beforeEach(waitForAsync(() => {
    permissions = ['ALL_FUNCTIONS'];
    TestBed.configureTestingModule({
      imports: [SharedModule, DirectivesModule],
      declarations: [IdentitiesTabComponent],
      providers: [
        {
          provide: ActivatedRoute,
          useValue: {
            parent: { snapshot: { paramMap: convertToParamMap({ clientId: '42' }) } },
            data: of({
              clientIdentities: [row],
              clientIdentifierTemplate: {
                allowedDocumentTypes: [{ id: 9, name: 'Company registration' }],
              },
            }),
          },
        },
        { provide: AuthenticationService, useValue: { getCredentials: () => ({ permissions }) } },
      ],
      errorOnUnknownElements: true,
      errorOnUnknownProperties: true,
    }).compileComponents();
  }));
  async function render() {
    fixture = TestBed.createComponent(IdentitiesTabComponent);
    http = TestBed.inject(HttpTestingController);
    fixture.detectChanges();
    await fixture.whenStable();
    fixture.detectChanges();
    return fixture.componentInstance;
  }
  function load() {
    http.expectOne('/clients/42/identifiers').flush([{ ...row, documents: undefined }]);
    http.expectOne('/client_identifiers/7/documents').flush(row.documents);
    http.expectOne('/clients/42/identifiers/template').flush({ allowedDocumentTypes: [row.documentType] });
  }
  afterEach(() => {
    TestBed.inject(MatDialog).closeAll();
    http?.verify();
  });
  it('rejects malformed NIN/BVN without sending a save request', async () => {
    await render();
    const c = fixture.componentInstance;
    c.types = [{ id: 9, name: 'NIN' }];
    c.form.patchValue({ documentTypeId: '9', documentKey: 'abc123', status: 'Active' });
    c.save();
    http.expectNone((request) => request.method === 'POST' || request.method === 'PUT');
    expect(c.editorError).toContain('exactly 11 digits');
  });
  it('previews identifier evidence without replacing the saved identifier', async () => {
    await render();
    const dialog = spyOn(TestBed.inject(MatDialog), 'open').and.callThrough();
    fixture.componentInstance.previewDocument(row.documents[0]);
    http.expectOne('/client_identifiers/7/documents/4/attachment').flush(new Blob(['image'], { type: 'image/png' }));
    expect(dialog).toHaveBeenCalled();
  });
  it('renders identifier type, evidence, status and semantic actions', async () => {
    await render();
    const text = fixture.nativeElement.textContent;
    ['Company registration', 'Certificate', 'Active', 'Edit', 'Evidence'].forEach((v) => expect(text).toContain(v));
  });
  it('filters by identifier number', async () => {
    const c = await render();
    c.search = 'rc123';
    expect(c.rows.length).toBe(1);
    c.search = 'missing';
    expect(c.rows.length).toBe(0);
  });
  it('opens a native popup and defaults new identifiers to Active', async () => {
    const c = await render();
    c.open();
    fixture.detectChanges();
    await fixture.whenStable();
    expect(window.document.querySelector('.type-editor select')).toBeTruthy();
    expect(c.form.controls.status.value).toBe('Active');
    c.dialogRef.close();
    http.expectNone((r) => r.method === 'POST');
  });
  it('requires explicit reclassification of a legacy type and retains its number', async () => {
    const c = await render();
    c.open({ ...row, documentType: { id: 88, name: 'Old type' } });
    expect(c.form.controls.documentTypeId.value).toBe('');
    expect(c.form.controls.documentKey.value).toBe('RC123');
    c.save();
    http.expectNone((r) => r.method === 'PUT');
    expect(c.editorError).toContain('Choose');
  });
  it('updates type and status without replacing evidence and suppresses double submit', async () => {
    const c = await render();
    c.open(row);
    c.form.patchValue({ status: 'Inactive' });
    c.save();
    c.save();
    const req = http.expectOne('/clients/42/identifiers/7');
    expect(req.request.method).toBe('PUT');
    expect(req.request.body).toEqual({
      documentTypeId: 9,
      documentKey: 'RC123',
      description: 'Company identity',
      status: 'Inactive',
    });
    req.flush({ resourceId: 7 });
    await fixture.whenStable();
    load();
    expect(c.rows[0].documents[0].name).toBe('Certificate');
  });
  it('keeps edits visible after a validation rejection', async () => {
    const c = await render();
    c.open(row);
    c.form.patchValue({ description: 'Retained' });
    c.save();
    http
      .expectOne('/clients/42/identifiers/7')
      .flush({ errors: [{ defaultUserMessage: 'Duplicate identifier' }] }, { status: 400, statusText: 'Invalid' });
    await fixture.whenStable();
    expect(c.editorError).toContain('Duplicate');
    expect(c.form.controls.description.value).toBe('Retained');
    expect(c.dialogRef.disableClose).toBe(false);
  });
  it('blocks retries after an uncertain response', async () => {
    const c = await render();
    c.open(row);
    c.save();
    http.expectOne('/clients/42/identifiers/7').flush({}, { status: 500, statusText: 'Unknown' });
    await fixture.whenStable();
    c.save();
    expect(c.uncertain).toBe(true);
    http.expectNone((r) => r.method === 'PUT');
  });
  it('requires a valid evidence file before submitting', async () => {
    const c = await render();
    c.openEvidence(row);
    c.upload();
    expect(c.editorError).toContain('PDF');
    http.expectNone((r) => r.method === 'POST');
  });
  it('uploads evidence to the existing identifier and refreshes actual records', async () => {
    const c = await render();
    c.openEvidence(row);
    c.evidenceName = 'Certificate';
    c.selectedFile = new File(['synthetic'], 'certificate.pdf');
    c.upload();
    c.upload();
    const req = http.expectOne('/client_identifiers/7/documents');
    expect(req.request.body.get('name')).toBe('Certificate');
    req.flush({ resourceId: 10 });
    await fixture.whenStable();
    load();
    expect(c.rows[0].documents[0].name).toBe('Certificate');
  });
  it('hides modification controls for a read-only user', async () => {
    permissions = ['READ_CLIENTIDENTIFIER', 'READ_DOCUMENT'];
    await render();
    const labels = Array.from(fixture.nativeElement.querySelectorAll('button')).map((b: HTMLButtonElement) =>
      b.textContent.trim(),
    );
    expect(labels).not.toContain('Edit');
    expect(labels).not.toContain('Add identifier');
    expect(labels).not.toContain('Delete');
  });
});
