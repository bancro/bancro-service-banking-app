import { Component, ChangeDetectionStrategy } from '@angular/core';
import { UntypedFormBuilder } from '@angular/forms';
import { Router } from '@angular/router';
import { MatDialog } from '@angular/material/dialog';
import { AuthenticationService } from 'app/core/authentication/authentication.service';
import { SettingsService } from 'app/settings/settings.service';
import { AccountingService } from '../accounting.service';
import { DateAccountingActionDirective } from '../date-accounting-action.directive';
@Component({
  selector: 'mifosx-periodic-accruals',
  templateUrl: './periodic-accruals.component.html',
  styleUrls: ['./periodic-accruals.component.scss'],
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: false,
})
export class PeriodicAccrualsComponent extends DateAccountingActionDirective {
  override provisioning = false;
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
  get periodicAccrualsForm() {
    return this.form;
  }
}
