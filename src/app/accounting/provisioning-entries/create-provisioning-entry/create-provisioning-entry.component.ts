import { Component, ChangeDetectionStrategy } from '@angular/core';
import { UntypedFormBuilder } from '@angular/forms';
import { Router } from '@angular/router';
import { MatDialog } from '@angular/material/dialog';
import { AuthenticationService } from 'app/core/authentication/authentication.service';
import { SettingsService } from 'app/settings/settings.service';
import { AccountingService } from '../../accounting.service';
import { DateAccountingActionDirective } from '../../date-accounting-action.directive';
@Component({
  selector: 'mifosx-create-provisioning-entry',
  templateUrl: './create-provisioning-entry.component.html',
  styleUrls: ['./create-provisioning-entry.component.scss'],
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: false,
})
export class CreateProvisioningEntryComponent extends DateAccountingActionDirective {
  override provisioning = true;
  constructor(
    fb: UntypedFormBuilder,
    service: AccountingService,
    settings: SettingsService,
    router: Router,
    dialog: MatDialog,
    auth: AuthenticationService,
  ) {
    super(fb, service, settings, router, dialog, auth);
  }
  get provisioningEntryForm() {
    return this.form;
  }
}
