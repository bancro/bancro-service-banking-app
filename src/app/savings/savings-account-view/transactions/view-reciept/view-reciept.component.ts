import { Component, OnInit, ChangeDetectionStrategy } from '@angular/core';
import { ActivatedRoute } from '@angular/router';

@Component({
  selector: 'mifosx-view-reciept',
  templateUrl: './view-reciept.component.html',
  styleUrls: ['./view-reciept.component.scss'],
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: false,
})
export class ViewRecieptComponent implements OnInit {
  transactionRecieptData: any;
  constructor(route: ActivatedRoute) {
    route.data.subscribe((data: any) => (this.transactionRecieptData = data.savingsTransactionReciept));
  }
  ngOnInit(): void {}
}
