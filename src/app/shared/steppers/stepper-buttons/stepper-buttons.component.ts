import { Component, Input, OnInit, ChangeDetectionStrategy } from '@angular/core';

@Component({
  selector: 'mifosx-stepper-buttons',
  templateUrl: './stepper-buttons.component.html',
  styleUrls: ['./stepper-buttons.component.scss'],
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: false,
})
export class StepperButtonsComponent implements OnInit {
  @Input() disablePrevious = false;
  @Input() disableNext = false;

  constructor() {}

  ngOnInit(): void {}
}
