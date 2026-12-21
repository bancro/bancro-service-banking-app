import { Component, ChangeDetectionStrategy } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { MatDialog } from '@angular/material/dialog';
import { AuthenticationService } from 'app/core/authentication/authentication.service';
import { AccountingService } from '../accounting.service';
import { ProvisionWorkspaceDirective } from './provision-workspace.directive';
@Component({
  selector: 'mifosx-provisioning-entries',
  templateUrl: './provisioning-entries.component.html',
  styleUrls: ['./provisioning-entries.component.scss'],
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: false,
})
export class ProvisioningEntriesComponent extends ProvisionWorkspaceDirective {
  override mode: 'list' | 'detail' | 'journal' = 'list';
  constructor(
    service: AccountingService,
    route: ActivatedRoute,
    router: Router,
    dialog: MatDialog,
    auth: AuthenticationService,
  ) {
    super(service, route, router, dialog, auth);
  }
}
