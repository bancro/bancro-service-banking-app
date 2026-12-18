import { Component } from '@angular/core';
import { CashOperationDirective } from '../cash-operation.directive';
@Component({
  selector: 'mifosx-settle-cash',
  templateUrl: '../cash-operation.html',
  styleUrls: ['../_cash-operation.scss'],
})
export class SettleCashComponent extends CashOperationDirective {
  mode: 'allocate' | 'settle' = 'settle';
}
