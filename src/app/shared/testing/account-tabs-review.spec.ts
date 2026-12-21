import { TestBed } from '@angular/core/testing';
import { MatDialog } from '@angular/material/dialog';
import { of, Subject } from 'rxjs';
import { SharedModule } from '../shared.module';
import { EntityNotesTabComponent } from '../tabs/entity-notes-tab/entity-notes-tab.component';
import { EntityDocumentsTabComponent } from '../tabs/entity-documents-tab/entity-documents-tab.component';
import { AuthenticationService } from 'app/core/authentication/authentication.service';
import { SettingsService } from 'app/settings/settings.service';

describe('Account tab review safeguards', () => {
  let dialog: any;
  let permissions: string[];
  beforeEach(async () => {
    permissions = ['ALL_FUNCTIONS'];
    dialog = { open: jasmine.createSpy().and.returnValue({ afterClosed: () => of({ delete: true }) }) };
    await TestBed.configureTestingModule({
      imports: [SharedModule],
      providers: [
        { provide: MatDialog, useValue: dialog },
        { provide: AuthenticationService, useValue: { getCredentials: () => ({ permissions }) } },
        { provide: SettingsService, useValue: { language: { code: 'en' }, dateFormat: 'dd MMMM yyyy', decimals: 2 } },
      ],
    }).compileComponents();
  });

  it('keeps a note after a rejected save and prevents duplicate requests while pending', () => {
    const fixture = TestBed.createComponent(EntityNotesTabComponent);
    const c = fixture.componentInstance;
    const result = new Subject();
    c.entityNotes = [];
    c.callbackAdd = jasmine.createSpy().and.returnValue(result);
    fixture.detectChanges();
    c.noteForm.patchValue({ note: 'Keep this local note' });
    c.addNote();
    c.addNote();
    expect(c.callbackAdd).toHaveBeenCalledTimes(1);
    result.error({ status: 400 });
    fixture.detectChanges();
    expect(c.noteForm.value.note).toBe('Keep this local note');
    expect(fixture.nativeElement.textContent).toContain('Your text has been kept');
    expect(c.saving).toBe(false);
  });

  it('clears only the successfully saved note, preserving newer typing', () => {
    const fixture = TestBed.createComponent(EntityNotesTabComponent);
    const c = fixture.componentInstance;
    const result = new Subject();
    c.entityNotes = [];
    c.callbackAdd = () => result;
    fixture.detectChanges();
    c.noteForm.patchValue({ note: 'First note' });
    c.addNote();
    c.noteForm.patchValue({ note: 'Next note' });
    result.next({ resourceId: 1 });
    result.complete();
    expect(c.noteForm.value.note).toBe('Next note');
  });

  it('rejects whitespace-only notes and shows the empty state', () => {
    const fixture = TestBed.createComponent(EntityNotesTabComponent);
    const c = fixture.componentInstance;
    c.entityNotes = [];
    c.callbackAdd = jasmine.createSpy();
    fixture.detectChanges();
    c.noteForm.patchValue({ note: '   ' });
    c.addNote();
    expect(c.callbackAdd).not.toHaveBeenCalled();
    expect(fixture.nativeElement.textContent).toContain('No notes yet');
  });

  it('retains a document after failed deletion and blocks duplicate requests', () => {
    const fixture = TestBed.createComponent(EntityDocumentsTabComponent);
    const c = fixture.componentInstance;
    const result = new Subject();
    c.entityDocuments = [{ id: '1', name: 'Synthetic evidence', fileName: 'test.png' }];
    c.callbackDelete = jasmine.createSpy().and.returnValue(result);
    fixture.detectChanges();
    c.deleteDocument('1', 1);
    c.deleteDocument('1', 1);
    expect(c.entityDocuments.length).toBe(1);
    expect(c.callbackDelete).toHaveBeenCalledTimes(1);
    result.error({ status: 403 });
    fixture.detectChanges();
    expect(c.dataSource.data.length).toBe(1);
    expect(fixture.nativeElement.textContent).toContain('It remains in the list');
  });

  it('removes a document only after a successful delete response', () => {
    const fixture = TestBed.createComponent(EntityDocumentsTabComponent);
    const c = fixture.componentInstance;
    const result = new Subject();
    c.entityDocuments = [{ id: '1', name: 'Synthetic evidence', fileName: 'test.png' }];
    c.callbackDelete = () => result;
    fixture.detectChanges();
    c.deleteDocument('1', 1);
    result.next({ resourceId: 1 });
    result.complete();
    fixture.detectChanges();
    expect(c.dataSource.data).toEqual([]);
    expect(fixture.nativeElement.textContent).toContain('No documents uploaded');
  });

  it('updates the document table after upload and reports completion', () => {
    const fixture = TestBed.createComponent(EntityDocumentsTabComponent);
    const c = fixture.componentInstance;
    c.entityDocuments = [];
    c.entityId = '42';
    c.entityType = 'loans';
    c.callbackUpload = jasmine.createSpy().and.returnValue(of({ resourceId: 9 }));
    dialog.open.and.returnValue({
      afterClosed: () => of({ fileName: 'Evidence', description: 'Synthetic', file: new File(['test'], 'test.txt') }),
    });
    fixture.detectChanges();
    c.uploadDocument();
    fixture.detectChanges();
    expect(c.dataSource.data[0].id).toBe(9);
    expect(fixture.nativeElement.textContent).toContain('Document uploaded');
  });
  for (const resource of ['CLIENTNOTE', 'GROUPNOTE', 'LOANNOTE', 'SAVINGNOTE']) {
    it('enforces independent note permissions for ' + resource, () => {
      permissions = ['READ_' + resource];
      const fixture = TestBed.createComponent(EntityNotesTabComponent);
      const c = fixture.componentInstance;
      c.noteResource = resource;
      c.entityNotes = [{ id: '1', note: 'Existing note', createdOn: new Date() }];
      c.callbackAdd = jasmine.createSpy().and.returnValue(of({ resourceId: 2 }));
      c.callbackEdit = jasmine.createSpy();
      c.callbackDelete = jasmine.createSpy();
      fixture.detectChanges();
      c.noteForm.patchValue({ note: 'Not authorized' });
      c.addNote();
      c.editNote('1', 'Existing note', 0);
      c.deleteNote('1', 0);
      expect(c.callbackAdd).not.toHaveBeenCalled();
      expect(dialog.open).not.toHaveBeenCalled();
      expect(fixture.nativeElement.querySelector('[aria-label="Edit note"]')).toBeNull();
      expect(fixture.nativeElement.querySelector('[aria-label="Delete note"]')).toBeNull();
      permissions = ['CREATE_' + resource];
      fixture.detectChanges();
      c.addNote();
      expect(c.callbackAdd).toHaveBeenCalledTimes(1);
      expect(c.can('UPDATE')).toBe(false);
      expect(c.can('DELETE')).toBe(false);
      permissions = ['UPDATE_' + resource];
      fixture.detectChanges();
      expect(fixture.nativeElement.querySelector('[aria-label="Edit note"]')).not.toBeNull();
      expect(fixture.nativeElement.querySelector('[aria-label="Delete note"]')).toBeNull();
    });
  }
  it('rechecks edit permission after the dialog closes', () => {
    permissions = ['UPDATE_LOANNOTE'];
    const response = new Subject();
    dialog.open.and.returnValue({ afterClosed: () => response });
    const fixture = TestBed.createComponent(EntityNotesTabComponent);
    const c = fixture.componentInstance;
    c.noteResource = 'LOANNOTE';
    c.entityNotes = [];
    c.callbackEdit = jasmine.createSpy();
    fixture.detectChanges();
    c.editNote('1', 'Existing', 0);
    permissions = [];
    response.next({ data: { value: { note: 'Changed' } } });
    expect(c.callbackEdit).not.toHaveBeenCalled();
  });

  it('passes a confirmed note edit to the parent and ignores cancelled edits', () => {
    const fixture = TestBed.createComponent(EntityNotesTabComponent);
    const c = fixture.componentInstance;
    c.entityNotes = [{ id: '1', note: 'Original' }];
    c.callbackEdit = jasmine.createSpy();
    fixture.detectChanges();
    dialog.open.and.returnValue({ afterClosed: () => of(undefined) });
    c.editNote('1', 'Original', 0);
    expect(c.callbackEdit).not.toHaveBeenCalled();
    dialog.open.and.returnValue({ afterClosed: () => of({ data: { value: { note: 'Updated' } } }) });
    c.editNote('1', 'Original', 0);
    expect(c.callbackEdit).toHaveBeenCalledWith('1', { note: 'Updated' }, 0);
    expect(c.entityNotes[0].note).toBe('Original');
  });
  it('requires note deletion confirmation and preserves the row until the parent succeeds', () => {
    const fixture = TestBed.createComponent(EntityNotesTabComponent);
    const c = fixture.componentInstance;
    c.entityNotes = [{ id: '1', note: 'Original' }];
    c.callbackDelete = jasmine.createSpy();
    fixture.detectChanges();
    dialog.open.and.returnValue({ afterClosed: () => of(undefined) });
    c.deleteNote('1', 0);
    expect(c.callbackDelete).not.toHaveBeenCalled();
    dialog.open.and.returnValue({ afterClosed: () => of({ delete: true }) });
    c.deleteNote('1', 0);
    expect(c.callbackDelete).toHaveBeenCalledWith('1', 0);
    expect(c.entityNotes.length).toBe(1);
  });
  it('uses the selected document ID for download and hides delete without its permission', () => {
    permissions = ['READ_DOCUMENT'];
    const fixture = TestBed.createComponent(EntityDocumentsTabComponent);
    const c = fixture.componentInstance;
    c.entityDocuments = [{ id: '9', name: 'Evidence', fileName: 'evidence.txt' }];
    c.callbackDownload = jasmine.createSpy();
    fixture.detectChanges();
    fixture.nativeElement.querySelector('[aria-label="Download document"]').click();
    expect(c.callbackDownload).toHaveBeenCalledWith('9');
    expect(fixture.nativeElement.querySelector('[aria-label="Delete document"]')).toBeNull();
  });
});
