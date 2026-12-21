import { Component, ChangeDetectionStrategy } from '@angular/core';

@Component({
  selector: 'mifosx-dashboard-svg',
  templateUrl: './dashboard.component.svg',
  styleUrls: ['./dashboard.component.css'],
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: false,
})
export class DashboardSvgComponent {
  fillColor = '#454745';
}
