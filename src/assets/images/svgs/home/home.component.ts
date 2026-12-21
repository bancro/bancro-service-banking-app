import { Component, Input, ChangeDetectionStrategy } from '@angular/core';

@Component({
  selector: 'mifosx-home-svg',
  templateUrl: './home.component.svg',
  styleUrls: ['./home.component.css'],
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: false,
})
export class HomeSvgComponent {
  @Input() fillColor = '#454745';
}
