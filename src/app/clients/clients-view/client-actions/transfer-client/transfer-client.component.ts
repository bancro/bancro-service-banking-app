import { finalize } from 'rxjs/operators';
/** Angular Imports */
import { Component, OnInit, ChangeDetectionStrategy } from '@angular/core';
import { UntypedFormGroup, UntypedFormBuilder, Validators } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';

/** Custom Services */
import { ClientsService } from 'app/clients/clients.service';
import { Dates } from 'app/core/utils/dates';
import { SettingsService } from 'app/settings/settings.service';

/**
 * Transfer Client Component
 */
@Component({
  selector: 'mifosx-transfer-client',
  templateUrl: './transfer-client.component.html',
  styleUrls: ['./transfer-client.component.scss'],
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: false,
})
export class TransferClientComponent implements OnInit {
  /** Minimum date allowed. */
  minDate = new Date(2000, 0, 1);
  /** Maximum date allowed. */
  maxDate = new Date();
  /** Transfer Client form. */
  transferClientForm: UntypedFormGroup;
  /** Client Data */
  officeData: any;
  /** Client Id */
  clientId: any;
  currentOfficeId: number;
  busy = false;

  /**
   * @param {FormBuilder} formBuilder Form Builder
   * @param {ClientsService} clientsService Clients Service
   * @param {Dates} dateUtils Date Utils
   * @param {ActivatedRoute} route Activated Route
   * @param {Router} router Router
   * @param {SettingsService} settingsService Setting service
   */
  constructor(
    private formBuilder: UntypedFormBuilder,
    private clientsService: ClientsService,
    private dateUtils: Dates,
    private route: ActivatedRoute,
    private router: Router,
    private settingsService: SettingsService,
  ) {
    this.route.data.subscribe((data: { clientActionData: any }) => {
      this.officeData = data.clientActionData;
    });
    this.clientId = this.route.parent.snapshot.params['clientId'];
  }

  ngOnInit() {
    this.maxDate = this.settingsService.businessDate;
    let parent = this.route.parent;
    while (parent) {
      const client = parent.snapshot?.data?.clientViewData;
      if (client?.officeId) {
        this.currentOfficeId = client.officeId;
      }
      const value = client?.activationDate;
      if (value) {
        const date = Array.isArray(value) ? new Date(value[0], value[1] - 1, value[2]) : new Date(value);
        if (Number.isFinite(date.getTime())) {
          this.minDate = date;
        }
        break;
      }
      parent = parent.parent;
    }
    this.createTransferClientForm();
  }

  /**
   * Creates the transfer client form.
   */
  createTransferClientForm() {
    this.transferClientForm = this.formBuilder.group({
      destinationOfficeId: [
        '',
        [
          Validators.required,
          (control: any) =>
            this.currentOfficeId && Number(control.value) === Number(this.currentOfficeId)
              ? { sameOffice: true }
              : null,
        ],
      ],
      transferDate: [
        '',
        [
          Validators.required,
          (control: any) => {
            if (!control.value) {
              return null;
            }
            const value = control.value instanceof Date ? control.value : new Date(control.value);
            return !Number.isFinite(value.getTime()) || value < this.minDate || value > this.maxDate
              ? { transferDateRange: true }
              : null;
          },
        ],
      ],
      note: [''],
    });
  }

  /**
   * Submits the form and transfers the client.
   */
  submit() {
    if (this.busy || this.transferClientForm.invalid) {
      return;
    }
    this.transferClientForm.markAllAsTouched();
    if (this.transferClientForm.invalid) {
      return;
    }
    const transferClientFormData = this.transferClientForm.value;
    const locale = this.settingsService.language.code;
    const dateFormat = this.settingsService.dateFormat;
    const prevTransferDate: Date = this.transferClientForm.value.transferDate;
    if (transferClientFormData.transferDate instanceof Date) {
      transferClientFormData.transferDate = this.dateUtils.formatDate(prevTransferDate, dateFormat);
    }
    const data = {
      ...transferClientFormData,
      dateFormat,
      locale,
    };
    this.busy = true;
    this.clientsService
      .executeClientCommand(this.clientId, 'proposeTransfer', data)
      .pipe(finalize(() => (this.busy = false)))
      .subscribe({
        next: () => {
          this.router.navigate(['../../'], { relativeTo: this.route });
        },
        error: () => {},
      });
  }
}
