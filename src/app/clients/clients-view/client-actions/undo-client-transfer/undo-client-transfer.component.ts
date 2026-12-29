/** Angular Imports */
import { Component, OnInit, ChangeDetectionStrategy } from '@angular/core';
import { UntypedFormGroup, UntypedFormBuilder } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';

/** Custom Services */
import { ClientsService } from 'app/clients/clients.service';
import { Dates } from 'app/core/utils/dates';
import { MatSnackBar } from '@angular/material/snack-bar';
import { SettingsService } from 'app/settings/settings.service';

/**
 * Undo Client Transfer Component
 */
@Component({
  selector: 'mifosx-undo-client-transfer',
  templateUrl: './undo-client-transfer.component.html',
  styleUrls: ['./undo-client-transfer.component.scss'],
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: false,
})
export class UndoClientTransferComponent implements OnInit {
  /** Undo Client Transfer form. */
  undoClientTransferForm: UntypedFormGroup;
  /** Client Id */
  clientId: any;
  submitting = false;
  actionError = '';
  /** Transfer Date */
  transferDate: any;

  /**
   * @param {FormBuilder} formBuilder Form Builder
   * @param {ClientsService} clientsService Clients Service
   * @param {ActivatedRoute} route Activated Route
   * @param {Router} router Router
   */
  constructor(
    private formBuilder: UntypedFormBuilder,
    private clientsService: ClientsService,
    private settingsService: SettingsService,
    private dateUtils: Dates,
    private route: ActivatedRoute,
    private router: Router,
    private snackBar: MatSnackBar,
  ) {
    this.route.data.subscribe((data: { clientActionData: any }) => {
      this.transferDate = data.clientActionData;
    });
    this.clientId = this.route.parent.snapshot.params['clientId'];
  }

  /**
   * Creates the undo client transfer form.
   */
  ngOnInit() {
    this.createUndoClientTransferForm();
  }

  /**
   * Creates the undo client transfer form.
   */
  createUndoClientTransferForm() {
    this.undoClientTransferForm = this.formBuilder.group({
      transferDate: {
        value: this.transferDate
          ? Array.isArray(this.transferDate)
            ? new Date(this.transferDate[0], this.transferDate[1] - 1, this.transferDate[2])
            : new Date(this.transferDate)
          : null,
        disabled: true,
      },
      note: [''],
    });
  }

  /**
   * Submits the form and undo the transfer of client
   * if successful redirects to the client.
   */
  submit() {
    if (this.submitting || this.undoClientTransferForm.invalid) {
      return;
    }
    this.submitting = true;
    this.actionError = '';
    const data = { note: this.undoClientTransferForm.get('note').value || '' };
    this.clientsService.executeClientCommand(this.clientId, 'withdrawTransfer', data).subscribe({
      next: (result: any) => {
        this.submitting = false;
        this.snackBar.open(
          result?.resourceId && !result?.rollbackTransaction
            ? 'Undo client transfer completed.'
            : 'Undo client transfer submitted for approval.',
          'Close',
          { duration: 5000 },
        );
        this.router.navigate(['../../'], { relativeTo: this.route });
      },
      error: () => {
        this.submitting = false;
        this.actionError =
          'Undo client transfer: the request could not be completed. Check that the customer transfer is still pending and your role can perform this action. Your note has been retained.';
      },
    });
  }
}
