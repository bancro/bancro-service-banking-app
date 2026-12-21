import { Component, ChangeDetectionStrategy } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { MatDialog } from '@angular/material/dialog';
import { AuthenticationService } from 'app/core/authentication/authentication.service';
import { OrganizationService } from '../organization.service';
import { PasswordPolicyDirective } from './password-policy.directive';
@Component({
  selector: 'mifosx-password-preferences',
  templateUrl: './password-policy.html',
  styleUrls: ['./_password-policy.scss'],
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: false,
})
export class PasswordPreferencesComponent extends PasswordPolicyDirective {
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
