import { isMultiRowDatatable } from 'app/core/utils/datatable-shape';
import { Component, OnInit, ChangeDetectionStrategy } from '@angular/core';
import { ActivatedRoute } from '@angular/router';

@Component({
  selector: 'mifosx-saving-product-datatable-tab',
  templateUrl: './saving-product-datatable-tab.component.html',
  styleUrls: ['./saving-product-datatable-tab.component.scss'],
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: false,
})
export class SavingProductDatatableTabComponent implements OnInit {
  entityId: string;
  entityDatatable: any;
  multiRowDatatableFlag: boolean;

  constructor(private route: ActivatedRoute) {
    this.entityId = this.route.parent.parent.snapshot.paramMap.get('productId');

    this.route.data.subscribe((data: { savingProductDatatable: any }) => {
      this.entityDatatable = data.savingProductDatatable;
      this.multiRowDatatableFlag = isMultiRowDatatable(this.entityDatatable);
    });
  }

  ngOnInit(): void {}
}
