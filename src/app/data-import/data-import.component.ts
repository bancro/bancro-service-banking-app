import { Component } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { BulkImports } from 'app/organization/bulk-import/view-bulk-import/bulk-imports';

@Component({
  selector: 'mifosx-app-data-import',
  templateUrl: './data-import.component.html',
  styleUrls: ['./data-import.component.scss']
})
export class DataImportComponent {
  readonly imports = BulkImports;
  readonly customFormsSelected: boolean;
  constructor(route: ActivatedRoute) { this.customFormsSelected = route.snapshot.queryParamMap.has('datatable'); }
}
