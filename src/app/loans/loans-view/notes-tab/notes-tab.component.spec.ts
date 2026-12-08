import { ComponentFixture, TestBed } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import { ActivatedRoute } from '@angular/router';
import { MatDialog } from '@angular/material/dialog';
import { of } from 'rxjs';
import { AuthenticationService } from 'app/core/authentication/authentication.service';
import { SettingsService } from 'app/settings/settings.service';
import { LoansService } from 'app/loans/loans.service';
import { EntityNotesTabComponent } from 'app/shared/tabs/entity-notes-tab/entity-notes-tab.component';
import { NotesTabComponent } from './notes-tab.component';
describe('Loan notes workflow regressions', () => {
  let fixture: ComponentFixture<NotesTabComponent>;
  let component: NotesTabComponent;
  let child: EntityNotesTabComponent;
  let service: any;
  let dialog: any;
  beforeEach(async () => {
    service = jasmine.createSpyObj('notes', ['createLoanNote', 'editLoanNote', 'deleteLoanNote']);
    service.createLoanNote.and.returnValue(of({ resourceId: 72 }));
    service.editLoanNote.and.returnValue(of({}));
    service.deleteLoanNote.and.returnValue(of({}));
    dialog = { open: jasmine.createSpy('open').and.returnValue({ afterClosed: () => of(undefined) }) };
    await TestBed.configureTestingModule({
      declarations: [NotesTabComponent, EntityNotesTabComponent],
      providers: [
        {
          provide: AuthenticationService,
          useValue: { getCredentials: () => ({ username: 'qa-reviewer', permissions: ['ALL_FUNCTIONS'] }) },
        },
        { provide: SettingsService, useValue: { dateFormat: 'dd MMMM yyyy', language: { code: 'en' } } },
        {
          provide: ActivatedRoute,
          useValue: {
            parent: { snapshot: { params: { loanId: '42' } } },
            data: of({
              loanNotes: [
                { id: 71, note: 'Saved synthetic note', createdByUsername: 'qa-reviewer', createdOn: [2026, 12, 1] },
              ],
            }),
          },
        },
        { provide: LoansService, useValue: service },
        { provide: MatDialog, useValue: dialog },
      ],
    }).compileComponents();
    fixture = TestBed.createComponent(NotesTabComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
    child = fixture.debugElement.query(By.directive(EntityNotesTabComponent)).componentInstance;
  });
  it('renders resolved notes for the route entity', () => {
    expect(component.entityId).toBe('42');
    expect(fixture.nativeElement.textContent).toContain('Saved synthetic note');
  });
  it('creates through the real child callback with the authenticated author', () => {
    child.noteForm.setValue({ note: 'New synthetic note' });
    child.addNote();
    expect(service.createLoanNote).toHaveBeenCalledWith('42', { note: 'New synthetic note' });
    expect(component.entityNotes[1].createdByUsername).toBe('qa-reviewer');
    expect(component.entityNotes[1].id).toBe(72);
  });
  it('edits through the real review callback', () => {
    dialog.open.and.returnValue({ afterClosed: () => of({ data: { value: { note: 'Edited note' } } }) });
    child.editNote('71', 'Saved synthetic note', 0);
    expect(service.editLoanNote).toHaveBeenCalledWith('42', '71', { note: 'Edited note' });
    expect(component.entityNotes[0].note).toBe('Edited note');
  });
  it('deletes only after affirmative dialog result', () => {
    dialog.open.and.returnValue({ afterClosed: () => of({ delete: true }) });
    child.deleteNote('71', 0);
    expect(service.deleteLoanNote).toHaveBeenCalledWith('42', '71');
    expect(component.entityNotes.length).toBe(0);
  });
  it('dismissed edit and delete dialogs preserve saved notes', () => {
    expect(() => child.editNote('71', 'Saved synthetic note', 0)).not.toThrow();
    expect(() => child.deleteNote('71', 0)).not.toThrow();
    expect(service.editLoanNote).not.toHaveBeenCalled();
    expect(service.deleteLoanNote).not.toHaveBeenCalled();
    expect(component.entityNotes.length).toBe(1);
  });
});
