import { Component } from '@angular/core';
import { WorkingCalendarDirective } from './working-calendar.directive';
@Component({
  selector: 'mifosx-working-days',
  templateUrl: './working-calendar.html',
  styleUrls: ['./_working-calendar.scss'],
})
export class WorkingDaysComponent extends WorkingCalendarDirective {}
