import { SettingsService } from 'app/settings/settings.service';
import { chartValueLabel } from '../chart-value-format';
/** Angular Imports */
import { Component, OnInit, OnDestroy, ChangeDetectionStrategy } from '@angular/core';
import { UntypedFormControl } from '@angular/forms';
import { ActivatedRoute } from '@angular/router';

/** rxjs Imports */
import { combineLatest, forkJoin, of, Subject } from 'rxjs';
import { catchError, startWith, switchMap, takeUntil } from 'rxjs/operators';

/** Custom Services */
import { HomeService } from '../../home.service';

/** Charting Imports */
import Chart from 'chart.js';
import { Dates } from 'app/core/utils/dates';

/**
 * Client Trends Bar Chart Component.
 */
@Component({
  selector: 'mifosx-client-trends-bar',
  templateUrl: './client-trends-bar.component.html',
  styleUrls: ['../dashboard-widget.scss'],
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: false,
})
export class ClientTrendsBarComponent implements OnInit, OnDestroy {
  /** Static Form control for office Id */
  officeId = new UntypedFormControl();
  /** Static Form control for time scale */
  timescale = new UntypedFormControl();
  /** Office Data */
  officeData: any;
  /** Chart.js chart */
  chart: any;
  /** Substitute for resolver */
  hideOutput = true;
  loading = false;
  error = '';
  private datedPeriods = false;
  private readonly destroy$ = new Subject<void>();

  /**
   * Fetches offices data from `resolve`
   * @param {HomeService} homeService Home Service
   * @param {ActivatedRoute} route Activated Route
   * @param {Dates} dateUtils Date Utils
   */
  constructor(
    private homeService: HomeService,
    private route: ActivatedRoute,
    private dateUtils: Dates,
    private settingsService: SettingsService,
  ) {
    this.route.data.subscribe((data: { offices: any }) => {
      this.officeData = data.offices;
    });
  }

  ngOnInit() {
    this.initializeControls();
    this.getChartData();
  }

  /**
   * Initialize the form controls for better UX.
   */
  initializeControls() {
    this.officeId.patchValue(this.officeData?.[0]?.id || 1);
    this.timescale.patchValue('Day');
  }

  /**
   * Subscribes to value changes of officeID and timescale controls,
   * Fetches data accordingly and sets charts based on fetched data.
   */
  getChartData() {
    combineLatest([
      this.officeId.valueChanges.pipe(startWith(this.officeId.value)),
      this.timescale.valueChanges.pipe(startWith(this.timescale.value)),
    ])
      .pipe(
        switchMap(([officeId, timescale]) => {
          this.loading = true;
          this.error = '';
          this.hideOutput = true;
          const sources =
            timescale === 'Week'
              ? [this.homeService.getClientTrendsByWeek(officeId), this.homeService.getLoanTrendsByWeek(officeId)]
              : timescale === 'Month'
              ? [this.homeService.getClientTrendsByMonth(officeId), this.homeService.getLoanTrendsByMonth(officeId)]
              : [this.homeService.getClientTrendsByDay(officeId), this.homeService.getLoanTrendsByDay(officeId)];
          return forkJoin(sources).pipe(
            catchError(() => {
              this.error = 'Trend data is currently unavailable. Try again or open Bancro reports.';
              return of(null);
            }),
          );
        }),
        takeUntil(this.destroy$),
      )
      .subscribe((data: any[]) => {
        this.loading = false;
        if (!data) {
          return;
        }
        try {
          if (!Array.isArray(data[0]) || !Array.isArray(data[1])) {
            throw new Error('Invalid trend response');
          }
          this.datedPeriods = data.every(
            (rows) => !rows.length || rows.every((row: any) => typeof row.periodStart === 'string'),
          );
          const configured = this.settingsService.businessDate;
          if (
            !this.datedPeriods &&
            configured &&
            Number.isFinite(configured.getTime()) &&
            this.dateUtils.formatDate(configured, 'yyyy-MM-dd') !== this.dateUtils.formatDate(new Date(), 'yyyy-MM-dd')
          ) {
            this.error =
              'The legacy trend report uses the calendar date, which differs from the business date. Open Bancro reports with an explicit date range to review accurate figures.';
            return;
          }
          const period = this.timescale.value;
          const labels = this.getLabels(period);
          this.setChart(
            labels,
            this.getCounts(data[0], labels, period, 'client'),
            this.getCounts(data[1], labels, period, 'loan'),
          );
          this.hideOutput = false;
        } catch {
          this.error = 'Trend data could not be displayed. Try again or open Bancro reports.';
        }
      });
  }

  ngOnDestroy() {
    this.destroy$.next();
    this.destroy$.complete();
    this.chart?.destroy();
  }

  /**
   * Gets Abscissa Labels.
   * @param {string} timescale User's timescale choice.
   */
  getLabels(timescale: string) {
    const configured = this.settingsService.businessDate;
    const date = new Date(configured && Number.isFinite(configured.getTime()) ? configured : new Date());
    if (this.datedPeriods) {
      const periods: string[] = [];
      if (timescale === 'Month') {
        date.setDate(1);
      }
      if (timescale === 'Week') {
        date.setDate(date.getDate() - date.getDay());
      }
      for (let index = 0; index < 12; index++) {
        if (timescale === 'Day') {
          date.setDate(date.getDate() - 1);
        }
        periods.unshift(this.dateUtils.formatDate(date, 'yyyy-MM-dd'));
        if (timescale === 'Month') {
          date.setMonth(date.getMonth() - 1);
        }
        if (timescale === 'Week') {
          date.setDate(date.getDate() - 7);
        }
      }
      return periods;
    }
    const labelsArray = [];
    switch (timescale) {
      case 'Day':
        while (labelsArray.length < 12) {
          date.setDate(date.getDate() - 1);
          const transformedDate = this.dateUtils.formatDate(date, 'd/M');
          labelsArray.push(transformedDate);
        }
        break;
      case 'Week':
        /** 1st January of present year */
        const onejan = new Date(date.getFullYear(), 0, 1);
        while (labelsArray.length < 12) {
          date.setDate(date.getDate() - 7);
          /** Gets current week number */
          const weekNumber = Math.ceil(((date.getTime() - onejan.getTime()) / 86400000 + onejan.getDay() + 1) / 7);
          labelsArray.push(weekNumber);
        }
        break;
      case 'Month':
        while (labelsArray.length < 12) {
          const transformedDate = this.dateUtils.formatDate(date, 'MMMM');
          labelsArray.push(transformedDate);
          date.setMonth(date.getMonth() - 1);
        }
        break;
    }
    return labelsArray.reverse();
  }

  /**
   * Get bar heights for clients/loans trends.
   * @param {any[]} response API response array.
   * @param {any[]} labels Abscissa Labels.
   * @param {string} timescale User's timescale choice.
   * @param {string} type 'client' or 'loan'.
   */
  getCounts(response: any[], labels: any[], timescale: string, type: string) {
    if (this.datedPeriods) {
      return labels.map((label) =>
        Number(response.find((entry) => entry.periodStart === label)?.[type === 'client' ? 'count' : 'lcount'] || 0),
      );
    }
    let counts: number[] = [];
    switch (timescale) {
      case 'Day':
        labels.forEach((label: any) => {
          const day = response.find((entry: any) => {
            const transformedDate = this.dateUtils.formatDate(entry.days, 'd/M');
            return transformedDate === label;
          });
          counts = this.updateCount(day, counts, type);
        });
        break;
      case 'Week':
        labels.forEach((label: any) => {
          const week = response.find((entry: any) => {
            return entry.Weeks === label;
          });
          counts = this.updateCount(week, counts, type);
        });
        break;
      case 'Month':
        labels.forEach((label: any) => {
          const month = response.find((entry: any) => {
            return entry.Months === label;
          });
          counts = this.updateCount(month, counts, type);
        });
        break;
    }
    return counts;
  }

  /**
   * Updates the counts array.
   * @param {any} span Time span.
   * @param {any[]} counts Counts.
   * @param {string} type 'client' or 'loan'
   */
  updateCount(span: any, counts: any[], type: string) {
    if (span) {
      switch (type) {
        case 'client':
          counts.push(span.count);
          break;
        case 'loan':
          counts.push(span.lcount);
          break;
      }
    } else {
      counts.push(0);
    }
    return counts;
  }

  /**
   * Creates an instance of Chart.js multi-bar chart.
   * Refer: https://www.chartjs.org/docs/latest/charts/bar.html for configuration details.
   * @param {any[]} labels Abscissa Labels.
   * @param {number[]} clientCounts Clients Ordinate.
   * @param {number[]} loanCounts Loans Ordinate.
   */
  displayLabels(labels: any[]): any[] {
    if (this.datedPeriods) {
      return labels.map((label) => {
        const start = new Date(label + 'T00:00:00');
        if (this.timescale.value === 'Month') {
          return this.dateUtils.formatDate(start, 'MMM yyyy');
        }
        if (this.timescale.value === 'Day') {
          return this.dateUtils.formatDate(start, 'd MMM');
        }
        const finish = new Date(start);
        finish.setDate(start.getDate() + 6);
        return this.dateUtils.formatDate(start, 'd MMM') + ' – ' + this.dateUtils.formatDate(finish, 'd MMM yyyy');
      });
    }
    if (this.timescale.value !== 'Week') {
      return labels;
    }
    const configured = this.settingsService.businessDate;
    const end = new Date(configured && Number.isFinite(configured.getTime()) ? configured : new Date());
    return labels.map((_label, index) => {
      const start = new Date(end);
      start.setDate(end.getDate() - (labels.length - index) * 7);
      start.setDate(start.getDate() - start.getDay());
      const finish = new Date(start);
      finish.setDate(start.getDate() + 6);
      return this.dateUtils.formatDate(start, 'd MMM') + ' – ' + this.dateUtils.formatDate(finish, 'd MMM yyyy');
    });
  }

  setChart(labels: any[], clientCounts: number[], loanCounts: number[]) {
    if (!this.chart) {
      this.chart = new Chart('client-trends-bar', {
        type: 'line',
        data: {
          labels: this.displayLabels(labels),
          datasets: [
            {
              label: 'New Clients',
              backgroundColor: '#8428f51f',
              data: clientCounts,
              borderColor: '#8428f5',
              borderWidth: 2,
              fill: 'origin',
            },
            {
              label: 'Loans Disbursed',
              backgroundColor: '#39c5f51f',
              borderColor: '#39c5f5',
              borderWidth: 2,
              data: loanCounts,
              fill: 'origin',
            },
          ],
        },
        options: {
          scales: { y: { beginAtZero: true, ticks: { precision: 0, stepSize: 1, maxTicksLimit: 8 } } },
          tooltips: { callbacks: { label: (item: any, chartData: any) => chartValueLabel(item, chartData, 0) } },
          layout: {
            padding: {
              top: 5,
              left: 10,
              right: 10,
            },
          },
        },
      });
    } else {
      this.chart.data.labels = this.displayLabels(labels);
      this.chart.data.datasets[0].data = clientCounts;
      this.chart.data.datasets[1].data = loanCounts;
      this.chart.update();
    }
  }
}
