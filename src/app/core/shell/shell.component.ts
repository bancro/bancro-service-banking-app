/** Angular Imports */
import { Component, OnInit, ChangeDetectorRef, OnDestroy, ChangeDetectionStrategy } from '@angular/core';
import { BreakpointObserver, Breakpoints } from '@angular/cdk/layout';
import { Router } from '@angular/router';

/** rxjs Imports */
import { Observable, Subscription } from 'rxjs';
import { map } from 'rxjs/operators';

/** Custom Services */
import { ProgressBarService } from '../progress-bar/progress-bar.service';

/**
 * Shell component.
 */
@Component({
  selector: 'mifosx-shell',
  templateUrl: './shell.component.html',
  styleUrls: ['./shell.component.scss'],
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: false,
})
export class ShellComponent implements OnInit, OnDestroy {
  /** Subscription to breakpoint observer for handset. */
  isHandset$: Observable<boolean> = this.breakpointObserver
    .observe(Breakpoints.Handset)
    .pipe(map((result) => result.matches));
  /** Sets the initial state of sidenav as collapsed. Not collapsed if false. */
  sidenavCollapsed = false;
  /** Progress bar mode. */
  progressBarMode: string;
  /** Subscription to progress bar. */
  progressBar$: Subscription;

  /**
   * @param {BreakpointObserver} breakpointObserver Breakpoint Observer to detect screen size.
   * @param {ProgressBarService} progressBarService Progress Bar Service.
   * @param {ChangeDetectorRef} cdr Change Detector Ref.
   */
  constructor(
    private breakpointObserver: BreakpointObserver,
    private progressBarService: ProgressBarService,
    private cdr: ChangeDetectorRef,
    private router: Router,
  ) {}

  get hasCustomHeading(): boolean {
    const ownHeadingRoutes = [
      'settings',
      'system/account-number-preferences',
      'self-service/users',
      'self-service/users/create',
      'self-service/app-configuration',
      'operations',
      'products',
      'organization',
      'system',
      'accounting',
      'appusers',
      'system/roles-and-permissions',
      'products/charges',
      'products/collaterals',
      'products/products-mix',
      'products/floating-rates',
      'system/codes',
      'system/data-tables',
      'system/reports',
      'organization/employees',
      'organization/offices',
      'products/loan-products',
      'products/saving-products',
      'products/share-products',
      'products/fixed-deposit-products',
      'products/custom-fixed-deposit-products',
      'products/recurring-deposit-products',
      'products/loan-products/create',
      'products/saving-products/create',
      'products/share-products/create',
      'products/fixed-deposit-products/create',
      'products/recurring-deposit-products/create',
    ];
    if (ownHeadingRoutes.includes(this.router.url.split(/[?#]/)[0].replace(/^\//, ''))) {
      return true;
    }
    return (
      /^\/products\/(loan|saving|share|fixed-deposit|recurring-deposit)-products\/[^/]+\/(edit|general)(?:[/?#]|$)/.test(
        this.router.url,
      ) ||
      /^\/products\/(tax-configurations|delinquency-bucket-configurations)([/?#]|$)/.test(this.router.url) ||
      /^\/(home|dashboard|activity-trail|teller-workstation|reports|payments|reconciliation|templates|organization\/bulk-import)([/?#]|$)/.test(
        this.router.url,
      ) ||
      /^\/(appusers|profile)(?:[/?#]|$)/.test(this.router.url) ||
      /^\/accounting\/chart-of-accounts\/gl-accounts(?:[/?#]|$)/.test(this.router.url) ||
      /^\/accounting\/accounting-rules(?:[/?#]|$)/.test(this.router.url) ||
      /^\/accounting\/financial-activity-mappings(?:[/?#]|$)/.test(this.router.url) ||
      /^\/accounting\/(?:periodic-accruals|migrate-opening-balances)(?:[?#]|$)/.test(this.router.url) ||
      /^\/accounting\/provisioning-entries(?:[/?#]|$)/.test(this.router.url) ||
      /^\/accounting\/closing-entries(?:[/?#]|$)/.test(this.router.url) ||
      /^\/accounting\/journal-entries(?:\/(?:create|frequent-postings))?(?:[?#]|$)/.test(this.router.url) ||
      /^\/accounting\/journal-entries\/transactions\/view(?:[/?#]|$)/.test(this.router.url) ||
      /^\/organization\/(?:manage-funds|payment-types|password-preferences|currencies|working-days|offices|employees|holidays|entity-data-table-checks|provisioning-criteria|fund-mapping)(?:[/?#]|$)/.test(
        this.router.url,
      ) ||
      /^\/organization\/tellers\/\d+\/cashiers(?:[/?#]|$)/.test(this.router.url) ||
      /^\/organization\/tellers(?:\/\d+)?(?:[?#]|$)/.test(this.router.url) ||
      /^\/organization\/(?:standing-instructions-history|bulkloan|adhoc-query|investors)(?:[/?#]|$)/.test(
        this.router.url,
      ) ||
      /^\/system\/codes(?:[/?#]|$)/.test(this.router.url) ||
      /^\/system\/account-number-preferences(?:[/?#]|$)/.test(this.router.url) ||
      /^\/system\/(configurations|manage-jobs|audit-trails|configure-mc-tasks|external-events|entity-to-entity-mapping|hooks|data-tables|roles-and-permissions|reports)(?:[/?#]|$)/.test(
        this.router.url,
      ) ||
      /^\/system\/external-services(?:\/(?:email|sms|amazon-s3|notification)(?:\/edit)?)?(?:[?#].*)?$/.test(
        this.router.url,
      ) ||
      /^\/self-service\/users\/view\/[^/]+(?:\/edit)?(?:[?#].*)?$/.test(this.router.url) ||
      /^\/clients(?:[?#].*)?$/.test(this.router.url) ||
      /^\/clients\/[^/]+\/edit(?:[?#].*)?$/.test(this.router.url) ||
      /^\/clients\/[^/]+\/actions\/(?:Create%20Self%20Service%20User|Create Self Service User)(?:[?#].*)?$/.test(
        this.router.url,
      ) ||
      /^\/clients\/[^/]+\/loans-accounts\/\d+(?:\/|$)/.test(this.router.url)
    );
  }

  /**
   * Subscribes to progress bar to update its mode.
   */
  ngOnInit() {
    this.progressBar$ = this.progressBarService.updateProgressBar.subscribe((mode: string) => {
      this.progressBarMode = mode;
      this.cdr.detectChanges();
    });
  }

  /**
   * Toggles the current collapsed state of sidenav according to the emitted event.
   * @param {boolean} event denotes state of sidenav
   */
  toggleCollapse($event: boolean) {
    this.sidenavCollapsed = $event;
    this.cdr.detectChanges();
  }

  /**
   * Unsubscribes from progress bar.
   */
  ngOnDestroy() {
    if (this.progressBar$) {
      this.progressBar$.unsubscribe();
    }
  }
}
