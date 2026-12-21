import { HasPermissionDirective } from 'app/directives/has-permission/has-permission.directive';
import { ActivatedRoute } from '@angular/router';
import { AuthenticationService } from 'app/core/authentication/authentication.service';
import { SettingsService } from 'app/settings/settings.service';
import { MatDialog } from '@angular/material/dialog';
import { of } from 'rxjs';
import { waitForAsync as async, ComponentFixture, TestBed } from '@angular/core/testing';

import { NotesTabComponent } from './notes-tab.component';

describe('NotesTabComponent', () => {
  let component: NotesTabComponent;
  let fixture: ComponentFixture<NotesTabComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [NotesTabComponent, HasPermissionDirective],
      providers: [
        {
          provide: AuthenticationService,
          useValue: { getCredentials: () => ({ username: 'qa-reviewer', permissions: ['ALL_FUNCTIONS'] }) },
        },
        { provide: SettingsService, useValue: { dateFormat: 'dd MMMM yyyy', language: { code: 'en' } } },
        {
          provide: ActivatedRoute,
          useValue: {
            parent: { snapshot: { params: { centerId: '42' } } },
            data: of({
              centerNotes: [
                {
                  id: 71,
                  note: 'Saved synthetic center note',
                  createdByUsername: 'qa-reviewer',
                  createdOn: [2026, 12, 1],
                },
              ],
            }),
          },
        },
        { provide: MatDialog, useValue: { open: () => ({ afterClosed: () => of(undefined) }) } },
      ],
    }).compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(NotesTabComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('dismissed dialogs preserve center notes', () => {
    expect(() => component.editNote('71', 'Saved synthetic center note', 0)).not.toThrow();
    expect(() => component.deleteNote('71', 0)).not.toThrow();
    expect(component.centerNotes.length).toBe(1);
  });
  it('should create', () => {
    expect(component.centerId).toBe('42');
    expect(fixture.nativeElement.textContent).toContain('Saved synthetic center note');
  });
});
