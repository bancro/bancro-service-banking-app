import { Component, ChangeDetectionStrategy } from '@angular/core';
import { WorkingCalendarDirective } from './working-calendar.directive';
@Component({
  selector: 'mifosx-working-days',
  templateUrl: './working-calendar.html',
  styleUrls: ['./_working-calendar.scss'],
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: false,
})
export class WorkingDaysComponent extends WorkingCalendarDirective {}
