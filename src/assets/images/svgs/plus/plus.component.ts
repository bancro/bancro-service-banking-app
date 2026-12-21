import { Component, ChangeDetectionStrategy } from '@angular/core';

@Component({
  selector: 'mifosx-plus-svg',
  templateUrl: './plus.component.svg',
  styleUrls: ['./plus.component.css'],
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: false,
})
export class PlusSvgComponent {
  fillColor = '#454745';
}
