import { chartValueLabel, reportCurrencyDigits } from '../chart-value-format';
/** Angular Imports */
import { Component, OnInit, OnDestroy, ChangeDetectionStrategy } from '@angular/core';
import { UntypedFormControl } from '@angular/forms';
import { ActivatedRoute } from '@angular/router';

/** Custom Services */
import { HomeService } from '../../home.service';

/** Charting Imports */
import Chart from 'chart.js';
import { of, Subject } from 'rxjs';
import { catchError, startWith, switchMap, takeUntil } from 'rxjs/operators';

/**
 * Amount Collected Pie Chart Component
 */
@Component({
  selector: 'mifosx-amount-collected-pie',
  templateUrl: './amount-collected-pie.component.html',
  styleUrls: ['../dashboard-widget.scss'],
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: false,
})
export class AmountCollectedPieComponent implements OnInit, OnDestroy {
  /** Static Form control for office Id */
  officeId = new UntypedFormControl();
  /** Office Data */
  officeData: any;
  /** Chart.js chart */
  chart: any;
  /** Substitute for resolver */
  hideOutput = true;
  /** Shows fallback element */
  showFallback = false;

  amounts: number[] = [];
  reportCurrency = '';
  currencyDigits = 2;
  get amountFormat(): string {
    return `1.${this.currencyDigits}-${this.currencyDigits}`;
  }
  currencyRows: any[] = [];
  loading = false;
  error = '';
  private readonly destroy$ = new Subject<void>();

  /**
   * Fetches offices data from `resolve`.
   * @param {HomeService} homeService Home Service.
   * @param {ActivatedRoute} route Activated Route.
   */
  constructor(
    private homeService: HomeService,
    private route: ActivatedRoute,
  ) {
    this.route.data.subscribe((data: { offices: any }) => {
      this.officeData = data.offices;
    });
  }

  /**
   * Sets the pie chart
   * Initialize with office Id 1 for better UX.
   */
  ngOnInit() {
    this.officeId.patchValue(this.officeData?.[0]?.id || 1);
    this.getChartData();
  }

  /**
   * Subscribes to value changes of office Id fetches chart data accordingly.
   */
  getChartData() {
    this.officeId.valueChanges
      .pipe(
        startWith(this.officeId.value),
        switchMap((officeId: number) => {
          this.loading = true;
          this.error = '';
          this.hideOutput = true;
          this.showFallback = false;
          this.amounts = [];
          this.currencyRows = [];
          this.reportCurrency = '';
          return this.homeService.getCollectedAmount(officeId).pipe(
            catchError(() => {
              this.error = 'Report data is currently unavailable. Try again or open Bancro reports.';
              return of(null);
            }),
          );
        }),
        takeUntil(this.destroy$),
      )
      .subscribe((response: any) => {
        this.loading = false;
        if (!response) {
          return;
        }
        if (!Array.isArray(response) || !response.length) {
          this.showFallback = Array.isArray(response);
          if (!Array.isArray(response)) {
            this.error = 'Report data could not be displayed.';
          }
          return;
        }
        this.currencyRows = response;
        this.selectCurrency(
          response.find((row: any) => (row.currencyCode || row.currency_code || '') === this.reportCurrency) ||
            response[0],
        );
      });
  }

  selectCurrency(row: any): void {
    this.hideOutput = true;
    this.showFallback = false;
    this.error = '';
    const data = Object.entries(row)
      .filter(([key]) => key !== 'currencyCode' && key !== 'currency_code' && key !== 'currencyDigits')
      .map(([, value]) => value)
      .slice(0, 2);
    if (data.length !== 2 || data.some((value) => value === null || !Number.isFinite(Number(value)))) {
      this.error = 'Report data could not be displayed.';
      return;
    }
    this.amounts = data.map(Number);
    this.reportCurrency = row.currencyCode || row.currency_code || '';
    this.currencyDigits = reportCurrencyDigits(row);
    if (this.amounts.every((value) => value === 0)) {
      this.showFallback = true;
      return;
    }
    this.setChart(this.amounts);
    this.hideOutput = false;
  }

  ngOnDestroy() {
    this.destroy$.next();
    this.destroy$.complete();
    this.chart?.destroy();
  }

  /**
   * Creates an instance of Chart.js pie chart
   * Refer: https://www.chartjs.org/docs/latest/charts/doughnut.html for configuration details.
   * @param {any} data Chart Data.
   */
  setChart(data: any) {
    if (!this.chart) {
      this.chart = new Chart('collection-pie', {
        type: 'doughnut',
        data: {
          labels: ['Pending', 'Collected'],
          datasets: [
            {
              backgroundColor: ['#eee8f7', '#8428f5'],
              data: data,
            },
          ],
        },
        options: {
          tooltips: {
            callbacks: {
              label: (item: any, chartData: any) =>
                chartValueLabel(item, chartData, this.currencyDigits) +
                (this.reportCurrency ? ' ' + this.reportCurrency : ''),
            },
          },
          layout: {
            padding: {
              top: 10,
              bottom: 15,
            },
          },
        },
      });
    } else {
      this.chart.data.datasets[0].data = data;
      this.chart.update();
    }
  }
}
