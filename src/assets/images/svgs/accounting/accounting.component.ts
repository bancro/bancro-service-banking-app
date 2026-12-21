import { Component, ChangeDetectionStrategy } from '@angular/core';

@Component({
  selector: 'mifosx-accounting-svg',
  templateUrl: './accounting.component.svg',
  styleUrls: ['./accounting.component.css'],
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: false,
})
export class AccountingSvgComponent {
  fillColor = '#454745';
}
