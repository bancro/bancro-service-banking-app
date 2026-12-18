import { Component, Input } from '@angular/core';

@Component({
  selector: 'mifosx-home-svg',
  templateUrl: './home.component.svg',
  styleUrls: ['./home.component.css'],
})
export class HomeSvgComponent {
  @Input() fillColor = '#454745';

}
