import { BulkImports } from './view-bulk-import/bulk-imports';
/** Angular Imports */
import { Component, OnInit, ChangeDetectionStrategy } from '@angular/core';

/**
 * Bulk Import component.
 */
@Component({
  selector: 'mifosx-bulk-import',
  templateUrl: './bulk-import.component.html',
  styleUrls: ['./bulk-import.component.scss'],
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: false,
})
export class BulkImportComponent implements OnInit {
  readonly imports = BulkImports;

  constructor() {}

  ngOnInit() {}
}
