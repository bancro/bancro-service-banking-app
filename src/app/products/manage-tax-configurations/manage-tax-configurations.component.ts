/** Angular Imports */
import { Component, OnInit, ChangeDetectionStrategy } from '@angular/core';

/**
 * Manage Tax Configurations component.
 */
@Component({
  selector: 'mifosx-manage-tax-configurations',
  styleUrls: ['./manage-tax-configurations.component.scss'],
  templateUrl: './manage-tax-configurations.component.html',
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: false,
})
export class ManageTaxConfigurationsComponent implements OnInit {
  constructor() {}

  ngOnInit() {}
}
