import { Component, ChangeDetectionStrategy } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { MatDialog } from '@angular/material/dialog';
import { AuthenticationService } from 'app/core/authentication/authentication.service';
import { OrganizationService } from 'app/organization/organization.service';
import { PaymentTypesWorkspaceDirective } from '../payment-types-workspace.directive';
@Component({
  selector: 'mifosx-create-payment-type',
  templateUrl: '../payment-types-workspace.html',
  styleUrls: ['../_payment-types-workspace.scss'],
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: false,
})
export class CreatePaymentTypeComponent extends PaymentTypesWorkspaceDirective {
  mode: 'list' | 'create' | 'edit' = 'create';
  constructor(
    route: ActivatedRoute,
    service: OrganizationService,
    router: Router,
    dialog: MatDialog,
    auth: AuthenticationService,
  ) {
    super(route, service, router, dialog, auth);
  }
}
