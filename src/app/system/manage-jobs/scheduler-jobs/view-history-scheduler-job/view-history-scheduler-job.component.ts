/** Angular Imports. */
import { Component, OnInit, ViewChild, ChangeDetectionStrategy } from '@angular/core';
import { MatPaginator } from '@angular/material/paginator';
import { MatTableDataSource } from '@angular/material/table';
import { MatSort } from '@angular/material/sort';
import { MatDialog } from '@angular/material/dialog';
import { ErrorDialogComponent } from 'app/shared/error-dialog/error-dialog.component';
import { ActivatedRoute } from '@angular/router';

@Component({
  selector: 'mifosx-view-history-scheduler-job',
  templateUrl: './view-history-scheduler-job.component.html',
  styleUrls: ['./view-history-scheduler-job.component.scss'],
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: false,
})
export class ViewHistorySchedulerJobComponent implements OnInit {
  /** Job History data. */
  jobHistoryData: any;
  /** Columns to be displayed in Scheduler Job History. */
  displayedColumns: string[] = ['version', 'run_start_time', 'run_end_time', 'status', 'run_type', 'error_log'];
  /** Data source for Scheduler Job History table. */
  dataSource: MatTableDataSource<any>;

  /** Paginator for Scheduler Job History table. */
  @ViewChild(MatPaginator, { static: true }) paginator: MatPaginator;
  /** Sorter for Scheduler Job History table. */
  @ViewChild(MatSort, { static: true }) sort: MatSort;

  /**
   * Retrieves the scheduler Job History data from `resolve`.
   * @param {ActivatedRoute} route Activated Route.
   */
  constructor(
    private route: ActivatedRoute,
    private dialog: MatDialog,
  ) {
    this.route.data.subscribe((data: { jobsSchedulerHistory: any }) => {
      this.jobHistoryData = data.jobsSchedulerHistory;
    });
  }

  /**
   * Filters data in scheduler Job History table based on passed value.
   * @param {string} filterValue Value to filter data.
   */
  applyFilter(value: string) {
    this.dataSource.filter = value.trim();
    this.paginator?.firstPage();
  }

  ngOnInit() {
    this.setJobHistory();
  }

  /**
   * Initializes the data source, paginator and sorter for scheduler Job History table.
   */
  setJobHistory() {
    this.dataSource = new MatTableDataSource(this.jobHistoryData?.pageItems || []);
    this.dataSource.paginator = this.paginator;
    this.dataSource.sort = this.sort;
    this.dataSource.sortingDataAccessor = (item, property) => {
      const keys: Record<string, string> = {
        run_start_time: 'jobRunStartTime',
        run_end_time: 'jobRunEndTime',
        run_type: 'triggerType',
      };
      return item[keys[property] || property] || '';
    };
    this.dataSource.filterPredicate = (row, filter) =>
      !filter || (/^\d+$/.test(filter) && String(row.version) === filter);
  }

  openError(version: any) {
    const row = this.jobHistoryData?.pageItems?.find((item: any) => item.version === version);
    if (!row) {
      return;
    }
    this.dialog.open(ErrorDialogComponent, {
      width: '760px',
      maxWidth: '95vw',
      data: row.jobRunErrorLog || 'No error details were supplied for this run.',
    });
  }
}
