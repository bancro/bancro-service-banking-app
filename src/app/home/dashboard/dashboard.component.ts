import { reportCurrencyDigits } from './chart-value-format';
import { readRecentPages, recentPageLabel } from '../../core/utils/recent-pages';
/** Angular Imports */
import { Component, OnInit, OnDestroy, ChangeDetectionStrategy } from '@angular/core';
import { Router } from '@angular/router';

/** rxjs Imports */
import { forkJoin, of, Subscription } from 'rxjs';
import { catchError } from 'rxjs/operators';

/** Custom Services */
import { HomeService } from '../home.service';
import { ActivityTrailService } from '../../activity-trail/activity-trail.service';
import { AuthenticationService } from '../../core/authentication/authentication.service';

/**
 * Dashboard component.
 */
@Component({
  selector: 'mifosx-dashboard',
  templateUrl: './dashboard.component.html',
  styleUrls: ['./dashboard.component.scss'],
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: false,
})
export class DashboardComponent implements OnInit, OnDestroy {
  /** Array of all user activities */
  userActivity: string[];
  /** Array of most recent user activities */
  recentActivities: string[];
  /** Array of most frequent user activities */
  frequentActivities: string[];

  /** Overview values are sourced from existing dashboard reports, never mocked. */
  collectedCurrency = '';
  collectedByCurrency: { currency: string; amount: number; format: string }[] = [];
  summaryLoading = true;
  canReadActivity = false;
  activityLoading = false;
  activityError = '';
  operationalActivities: any[] = [];
  private activityRequest: Subscription;
  private summaryRequest: Subscription;
  summary = {
    clients: null as number,
    loans: null as number,
    collected: null as number,
    disbursed: null as number,
  };

  /**
   * Gets user activities from local storage and uses the existing dashboard report service.
   */
  constructor(
    private router: Router,
    private homeService: HomeService,
    private activityService: ActivityTrailService,
    private authenticationService: AuthenticationService,
  ) {
    this.userActivity = readRecentPages(this.authenticationService.getCredentials()?.userId);
  }

  ngOnInit() {
    const permissions = this.authenticationService.getCredentials()?.permissions || [];
    this.canReadActivity = ['ALL_FUNCTIONS', 'ALL_FUNCTIONS_READ', 'READ_BANCRO_ACTIVITY_TRAIL'].some((permission) =>
      permissions.includes(permission),
    );
    this.recentActivities = this.getRecentActivities();
    this.frequentActivities = this.getFrequentActivities();
    this.loadSummary();
  }

  /**
   * Loads the four dashboard summary cards from the same report endpoints already used by the charts.
   * Failures are isolated so an unavailable report does not block the dashboard.
   */
  loadSummary() {
    this.loadOperationalActivity();
    this.summaryRequest?.unsubscribe();
    this.summaryLoading = true;
    const officeId = this.authenticationService.getCredentials()?.officeId;
    this.summaryRequest = forkJoin([
      this.canRead('CLIENT') ? this.homeService.getTotalClients().pipe(catchError(() => of(null))) : of(null),
      officeId && this.canRead('LoanTrendsByDay')
        ? this.homeService.getLoanTrendsByDay(officeId).pipe(catchError(() => of(null)))
        : of(null),
      officeId && this.canRead('Demand Vs Collection')
        ? this.homeService.getCollectedAmount(officeId).pipe(catchError(() => of(null)))
        : of(null),
      officeId && this.canRead('Disbursal Vs Awaitingdisbursal')
        ? this.homeService.getDisbursedAmount(officeId).pipe(catchError(() => of(null)))
        : of(null),
    ]).subscribe(
      (responses: any[]) => {
        this.summary.clients = this.totalElements(responses[0]);
        this.summary.loans = this.sumField(responses[1], 'lcount');
        this.collectedByCurrency = Array.isArray(responses[2])
          ? responses[2]
              .map((row: any) => ({
                currency: row.currencyCode || row.currency_code || '',
                amount: this.secondNumericValue([row]),
                format: `1.${reportCurrencyDigits(row)}-${reportCurrencyDigits(row)}`,
              }))
              .filter((row: any) => row.amount !== null)
          : [];
        this.summary.collected = this.secondNumericValue(responses[2]);
        this.collectedCurrency = responses[2]?.[0]?.currencyCode || responses[2]?.[0]?.currency_code || '';
        this.summary.disbursed = this.secondNumericValue(responses[3]);
        this.summaryLoading = false;
      },
      () => {
        this.summaryLoading = false;
      },
    );
  }

  activityLabel(activity: any): string {
    const raw = String(activity.summary || '').trim();
    const verbs: { [key: string]: string } = {
      WAIVE: 'Waived',
      UPDATE: 'Updated',
      CREATE: 'Created',
      DELETE: 'Deleted',
      APPROVE: 'Approved',
      REJECT: 'Rejected',
      ACTIVATE: 'Activated',
    };
    const nouns: { [key: string]: string } = {
      CLIENTCHARGE: 'customer charge',
      CLIENT: 'customer',
      ADDRESS: 'address',
      USER: 'user',
      SAVINGSACCOUNT: 'savings account',
    };
    const parts = raw.split(/[_\s]+/);
    const text = verbs[parts[0]]
      ? verbs[parts[0]] +
        ' ' +
        parts
          .slice(1)
          .map((word) => nouns[word] || word.toLowerCase())
          .join(' ')
      : raw;
    const record =
      activity.entity_name || activity.entityName || (activity.entity_id ? 'Record ' + activity.entity_id : '');
    return text + (record ? ' — ' + record : '');
  }

  loadOperationalActivity() {
    if (!this.canReadActivity) {
      return;
    }
    this.activityRequest?.unsubscribe();
    this.activityLoading = true;
    this.activityError = '';
    this.operationalActivities = [];
    this.activityRequest = this.activityService.searchPage({}, 0, 8).subscribe({
      next: (page) => {
        this.operationalActivities = page.pageItems;
        this.activityLoading = false;
      },
      error: () => {
        this.activityError = 'Recent activity could not be loaded.';
        this.activityLoading = false;
      },
    });
  }

  ngOnDestroy() {
    this.activityRequest?.unsubscribe();
    this.summaryRequest?.unsubscribe();
  }

  canRead(resource: string): boolean {
    const permissions = this.authenticationService.getCredentials()?.permissions || [];
    return ['ALL_FUNCTIONS', 'ALL_FUNCTIONS_READ', `READ_${resource}`].some((permission) =>
      permissions.includes(permission),
    );
  }

  /** Read the paged client search total used by the Clients screen. */
  private totalElements(response: any): number {
    if (!response) {
      return null;
    }
    const value = Number(response.totalElements);
    return Number.isFinite(value) ? value : null;
  }

  /** Sum a numeric field from a report response. */
  private sumField(response: any, field: string): number {
    if (!Array.isArray(response)) {
      return null;
    }
    return response.reduce((total: number, entry: any) => {
      const value = Number(entry && entry[field]);
      return total + (Number.isFinite(value) ? value : 0);
    }, 0);
  }

  /**
   * Existing collection/disbursement report components treat the second value as Collected/Disbursed.
   * Mirror that contract for the dashboard summary card.
   */
  private secondNumericValue(response: any): number {
    if (!Array.isArray(response) || !response.length || !response[0]) {
      return null;
    }
    const values = Object.keys(response[0])
      .filter((key) => key !== 'currencyCode' && key !== 'currency_code' && key !== 'currencyDigits')
      .map((key: string) => Number(response[0][key]));
    const value = values.length > 1 ? values[1] : values[0];
    return Number.isFinite(value) ? value : null;
  }

  /**
   * Returns the five most recently opened distinct pages.
   */
  recentLabel(url: string): string {
    return recentPageLabel(this.authenticationService.getCredentials()?.userId, url);
  }

  getRecentActivities() {
    const reverseActivities = [...(this.userActivity || [])].reverse();
    const uniqueActivities: string[] = [];
    reverseActivities.forEach((activity: string) => {
      if (!uniqueActivities.includes(activity)) {
        uniqueActivities.push(activity);
      }
    });
    const recentPages = uniqueActivities
      .filter((activity: string) => !['/', '/login', '/home', '/dashboard'].includes(activity))
      .slice(0, 5);
    return recentPages;
  }

  /**
   * Returns top eight frequent activities.
   */
  getFrequentActivities() {
    const frequencyCounts: any = {};
    let index = (this.userActivity || []).length;
    while (index) {
      frequencyCounts[this.userActivity[--index]] = (frequencyCounts[this.userActivity[index]] || 0) + 1;
    }
    const frequencyCountsArray = Object.entries(frequencyCounts);
    const topEigthFrequentActivities = frequencyCountsArray
      .sort((a: any, b: any) => b[1] - a[1])
      .map((entry: any[]) => entry[0])
      .filter((activity: string) => !['/', '/login', '/home', '/dashboard'].includes(activity))
      .slice(0, 8);
    return topEigthFrequentActivities;
  }

  /**
   * Navigates to the activity
   */
  navigatetoActivity(activity: string) {
    this.router.navigateByUrl(activity);
  }
}
