import { Component, ChangeDetectionStrategy } from '@angular/core';

@Component({
  selector: 'mifosx-minus-svg',
  templateUrl: './minus.component.svg',
  styleUrls: ['./minus.component.css'],
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: false,
})
export class MinusSvgComponent {
  fillColor = '#454745';
}
