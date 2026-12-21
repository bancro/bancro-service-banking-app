import { Component, OnDestroy, OnInit, ChangeDetectionStrategy } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { PageEvent } from '@angular/material/paginator';
import { combineLatest, Subscription } from 'rxjs';

@Component({
  selector: 'mifosx-reports',
  templateUrl: './reports.component.html',
  styleUrls: ['./reports.component.scss'],
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: false,
})
export class ReportsComponent implements OnInit, OnDestroy {
  reports: any[] = [];
  filteredReports: any[] = [];
  categories: string[] = [];
  filter = '';
  searchText = '';
  sortKey = 'reportName';
  sortAscending = true;
  pageIndex = 0;
  pageSize = 10;
  private routeSubscription: Subscription;

  constructor(
    private route: ActivatedRoute,
    private router: Router,
  ) {}

  ngOnInit(): void {
    this.routeSubscription = combineLatest([this.route.data, this.route.params]).subscribe(([data, params]) => {
      this.reports = (data.reports || []).filter((report: any) => report.useReport !== false);
      this.categories = Array.from(
        new Set<string>(this.reports.map((report) => report.reportCategory).filter(Boolean)),
      ).sort();
      this.filter = params.filter || '';
      this.refresh();
    });
  }

  ngOnDestroy(): void {
    this.routeSubscription?.unsubscribe();
  }

  get visibleReports(): any[] {
    return this.filteredReports.slice(this.pageIndex * this.pageSize, (this.pageIndex + 1) * this.pageSize);
  }

  applyFilter(value: string): void {
    this.searchText = value;
    this.refresh();
  }

  changeCategory(value: string): void {
    this.router.navigate(value ? ['/reports', value] : ['/reports']);
  }

  sortBy(key: string): void {
    this.sortAscending = key === this.sortKey ? !this.sortAscending : true;
    this.sortKey = key;
    this.refresh();
  }

  sortDirection(key: string): string {
    return key === this.sortKey ? (this.sortAscending ? 'ascending' : 'descending') : 'none';
  }

  changePage(event: PageEvent): void {
    this.pageIndex = event.pageIndex;
    this.pageSize = event.pageSize;
  }

  private refresh(): void {
    const query = this.searchText.trim().toLowerCase();
    this.filteredReports = this.reports
      .filter(
        (report) =>
          (!this.filter || report.reportCategory === this.filter) &&
          [report.reportName, report.reportCategory, report.reportType].some((value) =>
            String(value || '')
              .toLowerCase()
              .includes(query),
          ),
      )
      .sort(
        (a, b) =>
          String(a[this.sortKey] || '').localeCompare(String(b[this.sortKey] || ''), undefined, {
            numeric: true,
            sensitivity: 'base',
          }) * (this.sortAscending ? 1 : -1),
      );
    this.pageIndex = 0;
  }
}
