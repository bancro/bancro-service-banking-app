import { Component, ChangeDetectionStrategy } from '@angular/core';
import { CreateChargeComponent } from '../create-charge/create-charge.component';

/** Shares the validated native charge form for consistent creation and editing. */
@Component({
  selector: 'mifosx-edit-charge',
  templateUrl: '../create-charge/create-charge.component.html',
  styleUrls: ['../create-charge/create-charge.component.scss'],
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: false,
})
export class EditChargeComponent extends CreateChargeComponent {}
