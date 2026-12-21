import { ActivatedRoute } from '@angular/router';
/** Angular Imports */
import { Component, OnInit, ViewChild, AfterViewInit, OnDestroy, ChangeDetectionStrategy } from '@angular/core';
import { MatPaginator } from '@angular/material/paginator';
import { MatSort } from '@angular/material/sort';
import { UntypedFormControl } from '@angular/forms';

/** rxjs Imports */
import { merge, Subject } from 'rxjs';
import { tap, takeUntil, distinctUntilChanged, debounceTime } from 'rxjs/operators';

/** Custom Services */
import { GroupsService } from './groups.service';

/** Custom Data Source */
import { GroupsDataSource } from './groups.datasource';

/**
 * Groups component.
 */
@Component({
  selector: 'mifosx-app-groups',
  templateUrl: './groups.component.html',
  styleUrls: ['./groups.component.scss'],
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: false,
})
export class GroupsComponent implements OnInit, AfterViewInit, OnDestroy {
  private destroyed = new Subject<void>();
  createdRecordName = window.history.state?.createdRecordName || '';

  /** Name form control. */
  name = new UntypedFormControl();
  /** Columns to be displayed in groups table. */
  displayedColumns = ['name', 'accountNo', 'externalId', 'status', 'officeName'];
  /** Data source for groups table. */
  dataSource: GroupsDataSource;
  /** Groups filter. */
  filterGroupsBy = [
    {
      type: 'name',
      value: '',
    },
  ];

  /** Paginator for groups table. */
  @ViewChild(MatPaginator, { static: true }) paginator: MatPaginator;
  /** Sorter for groups table. */
  @ViewChild(MatSort, { static: true }) sort: MatSort;

  /**
   * @param {GroupsService} groupsService Groups Service
   */
  constructor(
    private groupsService: GroupsService,
    private route: ActivatedRoute,
  ) {}

  ngOnInit() {
    const initialName = this.route.snapshot.queryParamMap.get('name') || '';
    this.name.setValue(initialName, { emitEvent: false });
    this.filterGroupsBy[0].value = initialName;
    this.getGroups();
  }

  /**
   * Subscribes to all search filters:
   * Name
   * sort change and page change.
   */
  ngAfterViewInit() {
    this.name.valueChanges
      .pipe(
        debounceTime(350),
        takeUntil(this.destroyed),
        distinctUntilChanged(),
        tap((filterValue) => {
          this.applyFilter(filterValue, 'name');
        }),
      )
      .subscribe();

    this.sort.sortChange.pipe(takeUntil(this.destroyed)).subscribe(() => (this.paginator.pageIndex = 0));

    merge(this.sort.sortChange, this.paginator.page)
      .pipe(
        takeUntil(this.destroyed),
        tap(() => this.loadGroupsPage()),
      )
      .subscribe();
  }

  changeShowClosedGroups() {
    this.loadGroupsPage();
  }

  /**
   * Loads a page of groups.
   */
  loadGroupsPage() {
    if (!this.sort.direction) {
      this.sort.active = '';
    }
    this.dataSource.getGroups(
      this.filterGroupsBy,
      this.sort.active,
      this.sort.direction,
      this.paginator.pageIndex,
      this.paginator.pageSize || 10,
    );
  }

  /**
   * Filters data in groups table based on passed value and poperty.
   * @param {string} filterValue Value to filter data.
   * @param {string} property Property to filter data by.
   */
  applyFilter(filterValue: string, property: string) {
    filterValue = (filterValue || '').trim();
    const findIndex = this.filterGroupsBy.findIndex((filter) => filter.type === property);
    if (findIndex < 0 || this.filterGroupsBy[findIndex].value === filterValue) {
      return;
    }
    this.paginator.pageIndex = 0;
    this.filterGroupsBy[findIndex].value = filterValue;
    this.loadGroupsPage();
  }

  /**
   * Initializes the data source for groups table and loads the first page.
   */
  getGroups() {
    this.dataSource = new GroupsDataSource(this.groupsService);
    this.dataSource.getGroups(
      this.filterGroupsBy,
      this.sort.active,
      this.sort.direction,
      this.paginator.pageIndex,
      this.paginator.pageSize || 10,
    );
  }

  ngOnDestroy() {
    this.destroyed.next();
    this.destroyed.complete();
  }
}
