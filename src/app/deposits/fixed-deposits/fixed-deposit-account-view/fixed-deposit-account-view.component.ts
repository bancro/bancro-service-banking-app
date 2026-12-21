import { formErrorMessage } from 'app/core/http/request-error-message';
/** Angular Imports */
import { Component, OnInit, ChangeDetectionStrategy } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { MatDialog } from '@angular/material/dialog';
import { MatSnackBar } from '@angular/material/snack-bar';
import { of } from 'rxjs';
import { catchError } from 'rxjs/operators';

/** Custom Dialogs */
import { CalculateInterestDialogComponent } from './custom-dialogs/calculate-interest-dialog/calculate-interest-dialog.component';
import { PostInterestDialogComponent } from './custom-dialogs/post-interest-dialog/post-interest-dialog.component';
import { ToggleWithholdTaxDialogComponent } from './custom-dialogs/toggle-withhold-tax-dialog/toggle-withhold-tax-dialog.component';
import { BancroCommandDialogComponent } from './custom-dialogs/bancro-command-dialog/bancro-command-dialog.component';

/** Custom Button Config. */
import { FixedDepositsButtonsConfiguration } from './fixed-deposits-buttons.config';

/** Custom Services */
import { FixedDepositsService } from '../fixed-deposits.service';
import { SavingsService } from 'app/savings/savings.service';
import { ExternalApisService } from 'app/external-apis/external-apis.service';

/**
 * Fixed Deposits Account View Component
 */
@Component({
  selector: 'mifosx-fixed-deposit-account-view',
  templateUrl: './fixed-deposit-account-view.component.html',
  styleUrls: ['./fixed-deposit-account-view.component.scss'],
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: false,
})
export class FixedDepositAccountViewComponent implements OnInit {
  /** Fixed Deposits Account Data */
  fixedDepositsAccountData: any;
  /** Bancro Fixed Deposit extension data */
  bancroDetails: any;
  /** Tracks whether the Bancro add-on details endpoint is loading */
  isBancroDetailsLoading = false;
  /** Stores non-blocking Bancro details load errors */
  bancroDetailsError: string | null = null;
  eventPage = 0;
  readonly eventPageSize = 10;
  /** Savings Data Tables */
  savingsDatatables: any;
  /** Button Configurations */
  buttonConfig: FixedDepositsButtonsConfiguration;

  private readonly commandTitles: Record<string, string> = {
    payUpfrontInterest: 'Pay Upfront Interest',
    liquidateInterest: 'Liquidate Interest',
    liquidatePrincipal: 'Liquidate Principal',
    liquidatePrincipalAndInterest: 'Liquidate Principal + Interest',
    topupPrincipal: 'Top Up Principal',
    changeInterestRate: 'Change Interest Rate',
    changeTerm: 'Change Maturity',
    postAccounting: 'Post Accounting',
    retryAccounting: 'Retry Accounting',
    reverseBancroEvent: 'Reverse Bancro Event',
  };

  /**
   * Fetches fixed deposits account data from `resolve`
   * @param {ActivatedRoute} route Activated Route
   * @param {Router} router Router
   * @param {FixedDepositsService} fixedDepositsService Fixed Deposits Service
   * @param {SavingsService} savingsService Savings Service
   * @param {MatDialog} dialog Mat Dialog
   */
  constructor(
    private route: ActivatedRoute,
    private router: Router,
    private fixedDepositsService: FixedDepositsService,
    private savingsService: SavingsService,
    private externalApIService: ExternalApisService,
    public dialog: MatDialog,
    private snackBar: MatSnackBar,
  ) {
    this.route.data.subscribe((data: { fixedDepositsAccountData: any; savingsDatatables: any }) => {
      this.fixedDepositsAccountData = data.fixedDepositsAccountData;
      this.savingsDatatables = data.savingsDatatables;
    });
  }

  get events(): any[] {
    return this.bancroDetails?.events || [];
  }
  get actionGroups(): { message: string; options: { name: string; disabled?: boolean; message?: string }[] }[] {
    const groups = new Map<string, { name: string; disabled?: boolean; message?: string }[]>();
    for (const option of this.buttonConfig?.options || []) {
      const message = option.disabled ? option.message || 'Unavailable for this account.' : '';
      if (!groups.has(message)) {
        groups.set(message, []);
      }
      groups.get(message).push(option);
    }
    return Array.from(groups, ([message, options]) => ({ message, options })).sort(
      (a, b) => Number(!!a.message) - Number(!!b.message),
    );
  }
  get visibleEvents(): any[] {
    return this.events.slice(this.eventPage * this.eventPageSize, (this.eventPage + 1) * this.eventPageSize);
  }
  trackActionGroup(_index: number, group: { message: string }): string {
    return group.message;
  }
  trackAction(_index: number, option: { name: string }): string {
    return option.name;
  }
  canRetryEvent(event: any): boolean {
    return event.eventStatus !== 'REVERSED' && ['FAILED', 'PENDING'].includes(event.accountingStatus);
  }
  canCancelEvent(event: any): boolean {
    return (
      this.canRetryEvent(event) &&
      event.eventType !== 'changeInterestRate' &&
      event.eventType !== 'changeTerm' &&
      [true, 1].includes(event.requiresAccountingPosting) &&
      [false, 0].includes(event.hasNativeMovements) &&
      event.nativeSyncStatus !== 'POSTED'
    );
  }
  eventLabel(value: string): string {
    return (value || 'Unknown').replace(/([a-z])([A-Z])/g, '$1 $2').replace(/_/g, ' ');
  }
  canReviewReversal(event: any): boolean {
    return (
      this.fixedDepositsAccountData.status?.value === 'Active' &&
      this.events.find((item) => item.eventStatus !== 'REVERSED') === event &&
      event.eventType !== 'changeInterestRate' &&
      event.eventType !== 'changeTerm' &&
      event.accountingStatus === 'POSTED' &&
      event.nativeSyncStatus === 'POSTED' &&
      [true, 1].includes(event.hasNativeMovements)
    );
  }
  reviewReversal(event: any): void {
    if (this.events.includes(event) && this.canReviewReversal(event)) {
      this.handleBancroCommand('reverseBancroEvent', event);
    }
  }
  savingsEventStatus(event: any): string {
    if (event.accountingStatus === 'NOT_REQUIRED' && ![true, 1].includes(event.hasNativeMovements)) {
      return 'No savings movement required';
    }
    return this.eventLabel(event.nativeSyncStatus);
  }

  eventOutcome(event: any): string {
    if (event.eventStatus === 'REVERSED' || ['REVERSED', 'POSTED', 'NOT_REQUIRED'].includes(event.accountingStatus)) {
      return event.accountingLastResult || event.note || 'Completed';
    }
    return (
      event.accountingErrorMessage || event.nativeSyncErrorMessage || event.accountingLastResult || event.note || '—'
    );
  }
  recoverEvent(event: any, cancel: boolean = false): void {
    if (!this.events.includes(event) || !(cancel ? this.canCancelEvent(event) : this.canRetryEvent(event))) {
      return;
    }
    this.handleBancroCommand(cancel ? 'reverseBancroEvent' : 'retryAccounting', event);
  }

  ngOnInit() {
    this.setConditionalButtons();
    this.fetchBancroDetails();
  }

  /**
   * Adds options to button config conditionally.
   */
  setConditionalButtons() {
    const status = this.fixedDepositsAccountData.status.value;
    this.buttonConfig = new FixedDepositsButtonsConfiguration(status);
    if (this.fixedDepositsAccountData.taxGroup && status === 'Active') {
      if (this.fixedDepositsAccountData.withHoldTax) {
        this.buttonConfig.addOption({
          name: 'Disable Withhold Tax',
        });
      } else {
        this.buttonConfig.addOption({
          name: 'Enable Withhold Tax',
        });
      }
    }
  }

  /**
   * Refetches data for the component.
   * TODO: Replace by a custom reload component instead of hard-coded back-routing.
   */
  reload() {
    const clientId = this.fixedDepositsAccountData.clientId;
    const url: string = this.router.url;
    this.router
      .navigateByUrl(`/clients/${clientId}/fixed-deposits-accounts`, { skipLocationChange: true })
      .then(() => this.router.navigate([url]));
  }

  /**
   * Returns Bancro detail value with fallback to the generic fixed deposit account data.
   * @param key Field name.
   */
  getBancroValue(key: string): any {
    if (this.bancroDetails && this.bancroDetails[key] !== undefined && this.bancroDetails[key] !== null) {
      return this.bancroDetails[key];
    }
    return this.fixedDepositsAccountData ? this.fixedDepositsAccountData[key] : null;
  }

  /**
   * Customer-facing current FD balance. Bancro-enabled accounts use the adjusted principal balance
   * so top-ups and principal liquidations do not leave the header/performance values stale.
   */
  actionIcon(action: string): string {
    const icons: Record<string, string> = {
      'Premature Close': 'unlock',
      Close: 'lock',
      'Calculate Interest': 'table',
      'Modify Application': 'edit',
      Approve: 'check',
      'Undo Approval': 'undo',
      Activate: 'check-circle',
      Reject: 'times',
      'Withdraw By Client': 'arrow-left',
      Delete: 'trash',
      'Add Charge': 'plus',
      'Post Interest': 'coins',
      'Download Deal Certificate': 'download',
      'Pay Upfront Interest': 'coins',
      'Liquidate Interest': 'coins',
      'Liquidate Principal': 'arrow-right',
      'Liquidate Principal + Interest': 'exchange-alt',
      'Top Up Principal': 'plus',
      'Change Interest Rate': 'chart-line',
      'Change Maturity': 'calendar',
      'Post Accounting': 'book',
      'Retry Accounting': 'history',
      'Reverse Bancro Event': 'undo',
    };
    return icons[action] || 'file-alt';
  }

  get displayCurrentPrincipal(): any {
    if (this.fixedDepositsAccountData?.status?.closed || this.fixedDepositsAccountData?.status?.prematureClosed) {
      return 0;
    }
    return (
      this.bancroDetails?.currentPrincipalBalance ??
      this.bancroDetails?.principalBalance ??
      this.fixedDepositsAccountData?.depositAmount ??
      0
    );
  }

  get displayCurrentBalance(): any {
    if (!this.fixedDepositsAccountData?.status?.active) {
      return (
        this.fixedDepositsAccountData?.summary?.accountBalance ?? this.fixedDepositsAccountData?.accountBalance ?? 0
      );
    }
    return (
      this.bancroDetails?.principalBalance ??
      this.bancroDetails?.currentPrincipalBalance ??
      this.fixedDepositsAccountData?.summary?.accountBalance ??
      this.fixedDepositsAccountData?.accountBalance ??
      this.fixedDepositsAccountData?.depositAmount ??
      0
    );
  }

  /** Original booked deposit amount. */
  get displayOriginalDepositAmount(): any {
    return (
      this.bancroDetails?.depositAmount ??
      this.bancroDetails?.originalDepositAmount ??
      this.fixedDepositsAccountData?.depositAmount ??
      0
    );
  }

  /** Adjusted current principal/total deposit value after Bancro top-ups and liquidations. */
  get displayTotalDeposits(): any {
    return (
      this.bancroDetails?.totalDeposits ??
      this.fixedDepositsAccountData?.summary?.totalDeposits ??
      Number(this.displayOriginalDepositAmount) + Number(this.bancroDetails?.principalTopupAmount ?? 0)
    );
  }

  /** Maturity amount shown to customers. Bancro-enabled accounts use the net maturity amount. */
  get displayMaturityAmount(): any {
    return (
      this.bancroDetails?.netMaturityAmount ??
      this.bancroDetails?.maturityAmount ??
      this.fixedDepositsAccountData?.maturityAmount ??
      0
    );
  }

  get displayNetMaturityAmount(): any {
    return (
      this.bancroDetails?.netMaturityAmount ??
      this.fixedDepositsAccountData?.netMaturityAmount ??
      this.fixedDepositsAccountData?.maturityAmount ??
      0
    );
  }

  get displayPrincipalAndInterestAmountAtMaturity(): any {
    return (
      this.bancroDetails?.principalAndInterestAmountAtMaturity ??
      this.fixedDepositsAccountData?.principalAndInterestAmountAtMaturity ??
      this.fixedDepositsAccountData?.maturityAmount ??
      0
    );
  }

  get displayInterestAmountAtMaturity(): any {
    return (
      this.bancroDetails?.remainingAvailableInterest ??
      this.bancroDetails?.availableInterestAmount ??
      this.displayTotalProjectedInterest
    );
  }

  get displayTotalProjectedInterest(): any {
    return this.bancroDetails?.interestAmountAtMaturity ?? this.fixedDepositsAccountData?.interestAmountAtMaturity ?? 0;
  }

  get displayWithholdTaxAmountAtMaturity(): any {
    return (
      this.bancroDetails?.withholdTaxAmountAtMaturity ?? this.fixedDepositsAccountData?.withholdTaxAmountAtMaturity ?? 0
    );
  }

  get displayTotalInterestEarned(): any {
    return (
      this.bancroDetails?.totalInterestEarned ??
      this.bancroDetails?.interestAmountAtMaturity ??
      this.bancroDetails?.availableInterestAmount ??
      this.fixedDepositsAccountData?.summary?.totalInterestEarned ??
      0
    );
  }

  get hasBancroPrincipalAdjustments(): boolean {
    return (
      !!this.bancroDetails &&
      (Number(this.bancroDetails?.principalTopupAmount || 0) !== 0 ||
        Number(this.bancroDetails?.principalLiquidatedAmount || 0) !== 0)
    );
  }

  /**
   * Original Fineract product/account interest rate from the generic fixed deposit endpoint.
   * This remains the base/product chart rate and is kept for backward compatibility.
   */
  get displayOriginalInterestRate(): any {
    return (
      this.fixedDepositsAccountData?.nominalAnnualInterestRate ??
      this.fixedDepositsAccountData?.interestRate ??
      this.fixedDepositsAccountData?.annualInterestRate ??
      null
    );
  }

  /**
   * Interest rate to display on the Bancro-enabled account page.
   * Bancro rate changes are stored separately from the original Fineract interest chart,
   * so this prefers the Bancro effective/current rate and safely falls back to the generic rate.
   */
  get displayInterestRate(): any {
    const bancroRate = this.resolveBancroInterestRate();
    if (bancroRate !== null && bancroRate !== undefined && bancroRate !== '') {
      return bancroRate;
    }

    const originalRate = this.displayOriginalInterestRate;
    return originalRate !== null && originalRate !== undefined && originalRate !== '' ? originalRate : '--';
  }

  /**
   * True when the page is showing a Bancro rate override rather than the original product chart rate.
   */
  get hasBancroInterestRateOverride(): boolean {
    const bancroRate = this.resolveBancroInterestRate();
    const originalRate = this.displayOriginalInterestRate;

    if (
      bancroRate === null ||
      bancroRate === undefined ||
      bancroRate === '' ||
      originalRate === null ||
      originalRate === undefined ||
      originalRate === ''
    ) {
      return false;
    }

    return Number(bancroRate) !== Number(originalRate);
  }

  /**
   * Returns Bancro rate history/schedule rows in a defensive way because backend response names may evolve.
   */
  get bancroRateChanges(): any[] {
    if (!this.bancroDetails) {
      return [];
    }

    const candidates = [
      'rateSchedule',
      'rateSchedules',
      'interestRateSchedule',
      'interestRateSchedules',
      'rateChanges',
      'rateChangeHistory',
      'rateHistory',
    ];

    for (const key of candidates) {
      const value = this.bancroDetails[key];
      if (Array.isArray(value) && value.length) {
        return value;
      }
    }

    return [];
  }

  /**
   * Resolves the Bancro current/effective interest rate from direct fields or from the latest rate schedule row.
   */
  private resolveBancroInterestRate(): any {
    if (!this.bancroDetails) {
      return null;
    }

    const directFields = [
      'currentAnnualInterestRate',
      'effectiveAnnualInterestRate',
      'latestAnnualInterestRate',
      'bancroAnnualInterestRate',
      'newAnnualInterestRate',
      'annualInterestRate',
      'currentInterestRate',
      'effectiveInterestRate',
      'interestRate',
    ];

    for (const field of directFields) {
      const value = this.bancroDetails[field];
      if (value !== undefined && value !== null && value !== '') {
        return value;
      }
    }

    const rateRows = this.bancroRateChanges;
    if (!rateRows.length) {
      return null;
    }

    const sortedRows = [...rateRows].sort((a: any, b: any) => {
      const aDate = this.resolveRateEffectiveDate(a);
      const bDate = this.resolveRateEffectiveDate(b);
      return aDate.getTime() - bDate.getTime();
    });

    const today = new Date();
    const effectiveRows = sortedRows.filter(
      (row: any) => this.resolveRateEffectiveDate(row).getTime() <= today.getTime(),
    );
    const selected = effectiveRows.length ? effectiveRows[effectiveRows.length - 1] : sortedRows[sortedRows.length - 1];

    return this.resolveRateValue(selected);
  }

  /**
   * Resolves a rate value from a Bancro rate schedule/history row.
   */
  resolveRateValue(row: any): any {
    if (!row) {
      return null;
    }

    const fields = [
      'newAnnualInterestRate',
      'annualInterestRate',
      'currentAnnualInterestRate',
      'effectiveAnnualInterestRate',
      'rate',
      'interestRate',
    ];

    for (const field of fields) {
      const value = row[field];
      if (value !== undefined && value !== null && value !== '') {
        return value;
      }
    }

    return null;
  }

  /**
   * Resolves an effective date from a Bancro rate schedule/history row.
   */
  resolveRateEffectiveDateText(row: any): any {
    if (!row) {
      return null;
    }

    return row.effectiveFromDate ?? row.effective_from_date ?? row.effectiveDate ?? row.startDate ?? null;
  }

  private resolveRateEffectiveDate(row: any): Date {
    const rawDate = this.resolveRateEffectiveDateText(row);
    if (!rawDate) {
      return new Date(0);
    }

    if (Array.isArray(rawDate) && rawDate.length >= 3) {
      return new Date(rawDate[0], rawDate[1] - 1, rawDate[2]);
    }

    const parsed = new Date(rawDate);
    return isNaN(parsed.getTime()) ? new Date(0) : parsed;
  }

  /**
   * Performs action button/option action.
   * @param {string} name action name.
   */
  doAction(name: string) {
    if (this.buttonConfig?.options.some((option) => option.name === name && option.disabled)) {
      return;
    }
    switch (name) {
      case 'Approve':
      case 'Reject':
      case 'Activate':
      case 'Close':
      case 'Undo Approval':
      case 'Add Charge':
      case 'Withdraw By Client':
      case 'Premature Close':
        this.router.navigate([`actions/${name}`], { relativeTo: this.route });
        break;
      case 'Modify Application':
        this.router.navigate(['edit'], { relativeTo: this.route });
        break;
      case 'Delete':
        this.deleteFixedDepositsAccount();
        break;
      case 'Calculate Interest':
        this.calculateInterest();
        break;
      case 'Post Interest':
        this.postInterest();
        break;
      case 'Enable Withhold Tax':
        this.enableWithHoldTax();
        break;
      case 'Disable Withhold Tax':
        this.disableWithHoldTax();
        break;
      case 'Download Deal Certificate':
        this.downloadDealCertificate();
        break;
      case 'Pay Upfront Interest':
        this.handleBancroCommand('payUpfrontInterest');
        break;
      case 'Liquidate Interest':
        this.handleBancroCommand('liquidateInterest');
        break;
      case 'Liquidate Principal':
        this.handleBancroCommand('liquidatePrincipal');
        break;
      case 'Liquidate Principal + Interest':
        this.handleBancroCommand('liquidatePrincipalAndInterest');
        break;
      case 'Top Up Principal':
        this.handleBancroCommand('topupPrincipal');
        break;
      case 'Change Maturity':
        this.handleBancroCommand('changeTerm');
        break;
      case 'Change Interest Rate':
        this.handleBancroCommand('changeInterestRate');
        break;
      case 'Post Accounting':
        this.handleBancroCommand('postAccounting');
        break;
      case 'Retry Accounting':
        this.handleBancroCommand('retryAccounting');
        break;
      case 'Reverse Bancro Event':
        this.handleBancroCommand('reverseBancroEvent');
        break;
    }
  }

  /**
   * Loads the Bancro fixed deposit extension details after the generic fixed deposit endpoint succeeds.
   * Failure here is intentionally non-blocking so the generic Fineract fixed deposit page still works.
   */
  fetchBancroDetails() {
    if (!this.fixedDepositsAccountData?.id) {
      return;
    }

    this.isBancroDetailsLoading = true;
    this.bancroDetailsError = null;

    this.fixedDepositsService
      .getBancroDetails(this.fixedDepositsAccountData.id)
      .pipe(
        catchError((error: any) => {
          this.bancroDetailsError = formErrorMessage(error, 'Fixed deposits / Account details', 'GET');
          return of(null);
        }),
      )
      .subscribe((response: any) => {
        this.isBancroDetailsLoading = false;
        if (!response) {
          return;
        }

        this.bancroDetails = response;
        this.eventPage = Math.min(this.eventPage, Math.max(0, Math.ceil(this.events.length / this.eventPageSize) - 1));
        this.fixedDepositsAccountData.bancroDetails = response;
        this.setConditionalButtons();
        this.buttonConfig.applyBancroCapabilities(response);
      });
  }

  /**
   * Deletes Fixed Deposits Account.
   */
  private deleteFixedDepositsAccount() {
    const deleteFixedDepositsAccountDialogRef = this.dialog.open(BancroCommandDialogComponent, {
      width: '560px',
      maxWidth: '94vw',
      data: {
        command: 'deleteApplication',
        title: 'Delete submitted application',
        accountId: this.fixedDepositsAccountData.id,
      },
    });
    deleteFixedDepositsAccountDialogRef.afterClosed().subscribe((response: any) => {
      if (response?.completed) {
        this.router.navigate(['/clients', this.fixedDepositsAccountData.clientId, 'general']);
      }
    });
  }

  /**
   * Calculates fixed deposit account's interest
   */
  private calculateInterest() {
    const calculateInterestAccountDialogRef = this.dialog.open(CalculateInterestDialogComponent);
    calculateInterestAccountDialogRef.afterClosed().subscribe((response: any) => {
      if (response.confirm) {
        this.fixedDepositsService
          .executeFixedDepositsAccountCommand(this.fixedDepositsAccountData.id, 'calculateInterest', {})
          .subscribe(() => {
            this.reload();
          });
      }
    });
  }

  /**
   * Posts fixed deposit account's interest
   */
  private postInterest() {
    const postInterestAccountDialogRef = this.dialog.open(PostInterestDialogComponent);
    postInterestAccountDialogRef.afterClosed().subscribe((response: any) => {
      if (response.confirm) {
        this.fixedDepositsService
          .executeFixedDepositsAccountCommand(this.fixedDepositsAccountData.id, 'postInterest', {})
          .subscribe(() => {
            this.reload();
          });
      }
    });
  }

  /**
   * Download deal certficate externally
   */
  private downloadDealCertificate() {
    this.externalApIService.downloadDealCertificate(this.fixedDepositsAccountData.id);
  }

  /**
   * Opens the reusable Bancro command modal and posts the command to the Bancro endpoint.
   * @param command Bancro command.
   */
  private handleBancroCommand(command: string, event?: any) {
    const availability = this.bancroDetails?.commandAvailability?.[command];
    if (availability && availability.available === false) {
      this.snackBar.open(
        availability.reason || 'This Bancro action is not currently available for this fixed deposit.',
        'Close',
        { duration: 7000 },
      );
      return;
    }

    if (command === 'payUpfrontInterest' && this.bancroDetails?.upfrontInterestAlreadyTriggered) {
      this.snackBar.open(
        this.bancroDetails?.payUpfrontInterestBlockReason ||
          'Upfront interest has already been triggered for this fixed deposit.',
        'Close',
        { duration: 7000 },
      );
      return;
    }

    const title =
      event && command === 'reverseBancroEvent'
        ? this.canCancelEvent(event)
          ? 'Cancel unposted event'
          : 'Reverse posted movement'
        : this.commandTitles[command] ?? command;
    const dialogRef = this.dialog.open(BancroCommandDialogComponent, {
      width: '620px',
      maxWidth: '94vw',
      data: {
        command,
        title,
        accountId: this.fixedDepositsAccountData.id,
        bancroDetails: this.bancroDetails,
        activatedOnDate: this.fixedDepositsAccountData.timeline?.activatedOnDate,
        eventId: event?.id,
        postedReversal: !!event && this.canReviewReversal(event),
      },
    });

    dialogRef.afterClosed().subscribe((result: any) => {
      this.fetchBancroDetails();
      if (result?.completed) {
        this.snackBar.open(result.message, 'Close', { duration: 5000 });
      }
      if (result?.refresh) {
        this.reload();
      }
    });
  }

  /**
   * Enables withhold tax for fixed deposits account.
   * Fixed deposits endpoint is not supported so using Savings endpoint.
   */
  private enableWithHoldTax() {
    const deleteSavingsAccountDialogRef = this.dialog.open(ToggleWithholdTaxDialogComponent, {
      data: { isEnable: true },
    });
    deleteSavingsAccountDialogRef.afterClosed().subscribe((response: any) => {
      if (response.confirm) {
        this.savingsService
          .executeSavingsAccountUpdateCommand(this.fixedDepositsAccountData.id, 'updateWithHoldTax', {
            withHoldTax: true,
          })
          .subscribe(() => {
            this.reload();
          });
      }
    });
  }

  /**
   * Disables withhold tax for fixed deposits account
   * Fixed deposits endpoint is not supported so using Savings endpoint.
   */
  private disableWithHoldTax() {
    const disableWithHoldTaxDialogRef = this.dialog.open(ToggleWithholdTaxDialogComponent, {
      data: { isEnable: false },
    });
    disableWithHoldTaxDialogRef.afterClosed().subscribe((response: any) => {
      if (response.confirm) {
        this.savingsService
          .executeSavingsAccountUpdateCommand(this.fixedDepositsAccountData.id, 'updateWithHoldTax', {
            withHoldTax: false,
          })
          .subscribe(() => {
            this.reload();
          });
      }
    });
  }
}
