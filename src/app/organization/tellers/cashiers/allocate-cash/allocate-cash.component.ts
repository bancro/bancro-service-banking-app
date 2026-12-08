import { Component } from '@angular/core';
import { CashOperationDirective } from '../cash-operation.directive';
@Component({
  selector: 'mifosx-allocate-cash',
  templateUrl: '../cash-operation.html',
  styleUrls: ['../_cash-operation.scss'],
})
export class AllocateCashComponent extends CashOperationDirective {
  mode: 'allocate' | 'settle' = 'allocate';
}
