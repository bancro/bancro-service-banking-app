/** Angular Imports */
import { Component, ChangeDetectionStrategy } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';

/**
 * Center actions component.
 */
@Component({
  selector: 'mifosx-center-actions',
  templateUrl: './center-actions.component.html',
  styleUrls: ['./center-actions.component.scss'],
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: false,
})
export class CenterActionsComponent {
  /** Flag object to store possible actions and render appropriate UI to the user */
  actions: Record<string, boolean> = {
    Activate: false,
    'Assign Staff': false,
    Close: false,
    Attendance: false,
    'Attach Meeting': false,
    'Edit Meeting': false,
    'Edit Meeting Schedule': false,
    'Manage Groups': false,
    'Staff Assignment History': false,
  };

  /**
   * @param {ActivatedRoute} route Activated Route
   */
  constructor(
    private route: ActivatedRoute,
    private router: Router,
  ) {
    this.router.routeReuseStrategy.shouldReuseRoute = () => false;
    const name = this.route.snapshot.params['name'];
    this.actions[name] = true;
  }
}
