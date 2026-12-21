import { AuthenticationService } from 'app/core/authentication/authentication.service';
import { Component, Input, OnInit, ViewChild, ChangeDetectionStrategy } from '@angular/core';
import { UntypedFormBuilder, UntypedFormGroup, Validators } from '@angular/forms';
import { MatDialog } from '@angular/material/dialog';
import { ClientsService } from 'app/clients/clients.service';
import { GroupsService } from 'app/groups/groups.service';
import { LoansService } from 'app/loans/loans.service';
import { SavingsService } from 'app/savings/savings.service';
import { DeleteDialogComponent } from 'app/shared/delete-dialog/delete-dialog.component';
import { FormDialogComponent } from 'app/shared/form-dialog/form-dialog.component';
import { Observable } from 'rxjs';
import { finalize } from 'rxjs/operators';

@Component({
  selector: 'mifosx-entity-notes-tab',
  templateUrl: './entity-notes-tab.component.html',
  styleUrls: ['./entity-notes-tab.component.scss'],
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: false,
})
export class EntityNotesTabComponent implements OnInit {
  @ViewChild('formRef', { static: true }) formRef: any;

  @Input() entityId: string;
  @Input() noteResource = '';

  @Input() entityNotes: any;

  @Input() callbackAdd: (note: any) => Observable<any>;
  @Input() callbackEdit: (noteId: string, note: string, index: number) => void;
  @Input() callbackDelete: (noteId: string, index: number) => void;

  noteForm: UntypedFormGroup;
  saving = false;
  error = '';

  constructor(
    private formBuilder: UntypedFormBuilder,
    private auth: AuthenticationService,
    private savingsService: SavingsService,
    private loansService: LoansService,
    private clientsService: ClientsService,
    private groupsService: GroupsService,
    private dialog: MatDialog,
  ) {}

  can(action: string): boolean {
    const permissions = this.auth.getCredentials()?.permissions || [];
    return (
      permissions.includes('ALL_FUNCTIONS') ||
      (!!this.noteResource && permissions.includes(action + '_' + this.noteResource))
    );
  }

  ngOnInit() {
    this.createNoteForm();
  }

  createNoteForm() {
    this.noteForm = this.formBuilder.group({
      note: ['', Validators.required],
    });
  }

  addNote() {
    if (!this.can('CREATE') || this.saving || !this.noteForm.valid || !this.noteForm.value.note?.trim()) {
      return;
    }
    const submitted = this.noteForm.value.note;
    this.saving = true;
    this.error = '';
    this.callbackAdd({ note: submitted })
      .pipe(finalize(() => (this.saving = false)))
      .subscribe({
        next: () => {
          if (this.noteForm.value.note === submitted) {
            this.formRef.resetForm();
          }
        },
        error: () =>
          (this.error = 'Notes / Add note: Saving failed. Your text has been kept; review it and try again.'),
      });
  }

  editNote(noteId: string, noteContent: string, index: number) {
    if (!this.can('UPDATE')) {
      return;
    }
    const editNoteDialogRef = this.dialog.open(FormDialogComponent, {
      data: {
        formfields: [
          {
            controlName: 'note',
            required: true,
            value: noteContent,
            controlType: 'input',
            label: 'Note',
          },
        ],
        layout: {
          columns: 1,
          addButtonText: 'Confirm',
        },
        title: 'Edit Note',
      },
    });
    editNoteDialogRef.afterClosed().subscribe((response: any) => {
      if (this.can('UPDATE') && response?.data && response.data.value.note !== noteContent) {
        this.callbackEdit(noteId, response.data.value, index);
      }
    });
  }

  deleteNote(noteId: string, index: number) {
    if (!this.can('DELETE')) {
      return;
    }
    const deleteNoteDialogRef = this.dialog.open(DeleteDialogComponent, {
      data: { deleteContext: `Note: ${this.entityNotes[index].note}` },
    });
    deleteNoteDialogRef.afterClosed().subscribe((response: any) => {
      if (this.can('DELETE') && response?.delete) {
        this.callbackDelete(noteId, index);
      }
    });
  }
}
