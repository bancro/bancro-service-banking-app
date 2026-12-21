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
 * Reject Client Transfer Component
 */
@Component({
  selector: 'mifosx-reject-client-transfer',
  templateUrl: './reject-client-transfer.component.html',
  styleUrls: ['./reject-client-transfer.component.scss'],
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: false,
})
export class RejectClientTransferComponent implements OnInit {
  /** Reject Client Transfer form. */
  rejectClientTransferForm: UntypedFormGroup;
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

  ngOnInit() {
    this.createRejectClientTransferForm();
  }

  /**
   * Creates the reject client transfer form.
   */
  createRejectClientTransferForm() {
    this.rejectClientTransferForm = this.formBuilder.group({
      transferDate: { value: new Date(this.transferDate), disabled: true },
      note: [''],
    });
  }

  /**
   * Submits the form and reject the transfer of client
   * if successful redirects to the client.
   */
  submit() {
    if (this.submitting || this.rejectClientTransferForm.invalid) {
      return;
    }
    this.submitting = true;
    this.actionError = '';
    const data = { note: this.rejectClientTransferForm.get('note').value || '' };
    this.clientsService.executeClientCommand(this.clientId, 'rejectTransfer', data).subscribe({
      next: (result: any) => {
        this.submitting = false;
        this.snackBar.open(
          result?.resourceId && !result?.rollbackTransaction
            ? 'Reject client transfer completed.'
            : 'Reject client transfer submitted for approval.',
          'Close',
          { duration: 5000 },
        );
        this.router.navigate(['../../'], { relativeTo: this.route });
      },
      error: () => {
        this.submitting = false;
        this.actionError =
          'Reject client transfer: the request could not be completed. Check that the customer transfer is still pending and your role can perform this action. Your note has been retained.';
      },
    });
  }
}
