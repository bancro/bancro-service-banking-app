/** Angular Imports */
import { Component, ChangeDetectionStrategy } from '@angular/core';
import { AuthenticationService } from 'app/core/authentication/authentication.service';

/**
 * Checker Inbox and Tasks Component
 */
@Component({
  selector: 'mifosx-checker-inbox-and-tasks',
  templateUrl: './checker-inbox-and-tasks.component.html',
  styleUrls: ['./checker-inbox-and-tasks.component.scss'],
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: false,
})
export class CheckerInboxAndTasksComponent {
  constructor(private authentication: AuthenticationService) {}
  get canReview(): boolean {
    return (this.authentication.getCredentials()?.permissions || []).some(
      (permission) =>
        ['ALL_FUNCTIONS', 'ALL_FUNCTIONS_READ', 'CHECKER_SUPER_USER'].includes(permission) ||
        permission.endsWith('_CHECKER'),
    );
  }
}
