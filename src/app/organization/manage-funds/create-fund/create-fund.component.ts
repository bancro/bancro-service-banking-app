import { Component, ChangeDetectionStrategy } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { MatDialog } from '@angular/material/dialog';
import { AuthenticationService } from 'app/core/authentication/authentication.service';
import { OrganizationService } from 'app/organization/organization.service';
import { ConfigurationWizardService } from 'app/configuration-wizard/configuration-wizard.service';
import { FundsWorkspaceDirective } from '../funds-workspace.directive';
@Component({
  selector: 'mifosx-create-fund',
  templateUrl: '../funds-workspace.html',
  styleUrls: ['../_funds-workspace.scss'],
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: false,
})
export class CreateFundComponent extends FundsWorkspaceDirective {
  mode: 'list' | 'create' | 'edit' | 'view' = 'create';
  constructor(
    route: ActivatedRoute,
    service: OrganizationService,
    router: Router,
    dialog: MatDialog,
    auth: AuthenticationService,
    wizard: ConfigurationWizardService,
  ) {
    super(route, service, router, dialog, auth, wizard);
  }
}
