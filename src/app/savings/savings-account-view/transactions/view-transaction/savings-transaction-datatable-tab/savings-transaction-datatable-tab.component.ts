import { Component, OnInit, ChangeDetectionStrategy } from '@angular/core';

@Component({
  selector: 'mifosx-savings-transaction-datatable-tab',
  templateUrl: './savings-transaction-datatable-tab.component.html',
  styleUrls: ['./savings-transaction-datatable-tab.component.scss'],
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: false,
})
export class SavingsTransactionDatatableTabComponent implements OnInit {
  constructor() {}

  ngOnInit(): void {}
}
