import { Component, Input, OnInit, ChangeDetectionStrategy } from '@angular/core';
import { PaymentDetail } from './payment-detail-model';

@Component({
  selector: 'mifosx-transaction-payment-detail',
  templateUrl: './transaction-payment-detail.component.html',
  styleUrls: ['./transaction-payment-detail.component.scss'],
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: false,
})
export class TransactionPaymentDetailComponent implements OnInit {
  @Input() paymentDetailData: PaymentDetail;

  constructor() {}

  ngOnInit(): void {}
}
