import { Component, ChangeDetectionStrategy } from '@angular/core';
import { CashOperationDirective } from '../cash-operation.directive';
@Component({
  selector: 'mifosx-allocate-cash',
  templateUrl: '../cash-operation.html',
  styleUrls: ['../_cash-operation.scss'],
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: false,
})
export class AllocateCashComponent extends CashOperationDirective {
  mode: 'allocate' | 'settle' = 'allocate';
}
