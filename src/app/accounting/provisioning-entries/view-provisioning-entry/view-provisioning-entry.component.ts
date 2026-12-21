import { Component, ChangeDetectionStrategy } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { MatDialog } from '@angular/material/dialog';
import { AuthenticationService } from 'app/core/authentication/authentication.service';
import { AccountingService } from '../../accounting.service';
import { ProvisionWorkspaceDirective } from '../provision-workspace.directive';
@Component({
  selector: 'mifosx-view-provisioning-entry',
  templateUrl: './view-provisioning-entry.component.html',
  styleUrls: ['./view-provisioning-entry.component.scss'],
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: false,
})
export class ViewProvisioningEntryComponent extends ProvisionWorkspaceDirective {
  override mode: 'list' | 'detail' | 'journal' = 'detail';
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
