import { Component, Input, OnInit, OnChanges } from '@angular/core';

@Component({
  selector: 'mifosx-entity-datatable-tab',
  templateUrl: './entity-datatable-tab.component.html',
  styleUrls: ['./entity-datatable-tab.component.scss']
})
export class EntityDatatableTabComponent implements OnInit, OnChanges {

  @Input() multiRowDatatableFlag = false;
  @Input() entityDatatable: any;
  @Input() entityType: string;
  @Input() entityId: string;
  @Input() datatableName: string;

  constructor() { }

  ngOnInit(): void {
  }

  ngOnChanges(): void { this.multiRowDatatableFlag = !!this.entityDatatable?.columnHeaders?.some((column: any) => column.columnName.toLowerCase() === 'id'); }
}
