import { ActivatedRoute } from '@angular/router';
import { formErrorMessage } from 'app/core/http/request-error-message';
import { Component, OnInit, OnDestroy, ChangeDetectionStrategy, Optional } from '@angular/core';
import { FormBuilder, FormGroup } from '@angular/forms';
import { PageEvent } from '@angular/material/paginator';
import { Subscription } from 'rxjs';
import { timeout } from 'rxjs/operators';
import { ActivityTrailService, ActivitySummary } from './activity-trail.service';

@Component({
  selector: 'mifosx-bancro-activity-trail',
  templateUrl: './activity-trail.component.html',
  styleUrls: ['./activity-trail.component.scss'],
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: false,
})
export class ActivityTrailComponent implements OnInit, OnDestroy {
  summary: ActivitySummary | null = null;
  summaryLoading = false;
  summaryError = '';
  activities: any[] = [];
  selected: any;
  loading = false;
  error = '';
  filterForm: FormGroup;
  totalRows = 0;
  pageIndex = 0;
  pageSize = 25;
  private appliedFilters: any;
  private pageRequest: Subscription;
  private summaryRequest: Subscription;

  constructor(
    private fb: FormBuilder,
    private service: ActivityTrailService,
    @Optional() private route: ActivatedRoute = null,
  ) {
    this.filterForm = this.fb.group({
      category: [''],
      action: [''],
      status: [''],
      transactionReference: [''],
      entityType: [''],
      entityId: [''],
      username: [''],
      mine: [false],
    });
    this.appliedFilters = this.filterForm.getRawValue();
  }

  ngOnInit(): void {
    const params = this.route?.snapshot?.queryParams || {};
    const filters: any = {};
    for (const key of ['entityType', 'entityId', 'transactionReference']) {
      if (typeof params[key] === 'string' && params[key].length <= 200) {
        filters[key] = params[key];
      }
    }
    this.filterForm.patchValue(filters);
    this.appliedFilters = this.filterForm.getRawValue();
    this.refresh();
  }

  refresh(): void {
    this.summaryRequest?.unsubscribe();
    this.summary = null;
    this.summaryLoading = true;
    this.summaryError = '';
    this.summaryRequest = this.service
      .summary(this.appliedFilters)
      .pipe(timeout(15000))
      .subscribe({
        next: (x) => {
          this.summary = x;
          this.summaryLoading = false;
        },
        error: () => {
          this.summaryLoading = false;
          this.summaryError = 'Unable to load activity totals. Use Refresh to try again.';
        },
      });
    this.loadPage();
  }

  applyFilters(): void {
    this.appliedFilters = this.filterForm.getRawValue();
    this.pageIndex = 0;
    this.refresh();
  }

  changePage(event: PageEvent): void {
    this.pageIndex = event.pageSize === this.pageSize ? event.pageIndex : 0;
    this.pageSize = event.pageSize;
    this.loadPage();
  }

  ngOnDestroy(): void {
    this.pageRequest?.unsubscribe();
    this.summaryRequest?.unsubscribe();
  }

  private loadPage(): void {
    this.pageRequest?.unsubscribe();
    this.loading = true;
    this.error = '';
    this.selected = undefined;
    this.activities = [];
    this.pageRequest = this.service
      .searchPage(this.appliedFilters, this.pageIndex * this.pageSize, this.pageSize)
      .pipe(timeout(15000))
      .subscribe({
        next: (page) => {
          this.totalRows = page.totalFilteredRecords;
          if (this.totalRows > 0 && this.pageIndex * this.pageSize >= this.totalRows) {
            this.pageIndex = Math.floor((this.totalRows - 1) / this.pageSize);
            this.loadPage();
            return;
          }
          this.activities = page.pageItems;
          this.loading = false;
        },
        error: (e) => {
          this.loading = false;
          this.totalRows = 0;
          this.error = this.errorText(e, 'Unable to load activity. Please try again.');
        },
      });
  }

  reset(): void {
    this.filterForm.reset({
      category: '',
      action: '',
      status: '',
      transactionReference: '',
      entityType: '',
      entityId: '',
      username: '',
      mine: false,
    });
    this.pageSize = 25;
    this.applyFilters();
  }

  trackActivity(_index: number, row: any): string {
    return row.id;
  }

  open(row: any): void {
    this.selected = row;
  }

  details(row: any): any {
    if (!row?.details_json) {
      return null;
    }
    try {
      return JSON.parse(row.details_json);
    } catch (_) {
      return row.details_json;
    }
  }

  private errorText(e: any, fallback: string): string {
    return formErrorMessage(e, 'Operations / Activity trail / ' + fallback);
  }
}
