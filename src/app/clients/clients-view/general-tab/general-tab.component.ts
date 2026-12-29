import { FormDialogComponent } from 'app/shared/form-dialog/form-dialog.component';
/** Angular Imports */
import { Component, OnInit, OnDestroy, ChangeDetectionStrategy } from '@angular/core';
import { Router, ActivatedRoute } from '@angular/router';

/** Custom Services. */
import { Subscription } from 'rxjs';
import { MatDialog, MatDialogRef } from '@angular/material/dialog';
import { AccountsFilterPipe } from '../../../pipes/accounts-filter.pipe';
import { ClientRecordsDialogComponent, ClientRecordsDialogData } from './client-records-dialog.component';
import { ClientsService } from 'app/clients/clients.service';

/**
 * General Tab component.
 */
@Component({
  selector: 'mifosx-general-tab',
  templateUrl: './general-tab.component.html',
  styleUrls: ['./general-tab.component.scss'],
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: false,
})
export class GeneralTabComponent implements OnInit, OnDestroy {
  waiverOpen = false;
  waiverNotice = '';
  /** Open Loan Accounts Columns */
  openLoansColumns: string[] = [
    'Account No',
    'Loan Account',
    'Original Loan',
    'Loan Balance',
    'Amount Paid',
    'Type',
    'Actions',
  ];
  /** Closed Loan Accounts Columns */
  closedLoansColumns: string[] = [
    'Account No',
    'Loan Account',
    'Original Loan',
    'Loan Balance',
    'Amount Paid',
    'Type',
    'Closed Date',
  ];
  /** Open Savings Accounts Columns */
  openSavingsColumns: string[] = ['Account No', 'Saving Account', 'Last Active', 'Balance', 'Actions'];
  /** Closed Savings Accounts Columns */
  closedSavingsColumns: string[] = ['Account No', 'Saving Account', 'Closed Date'];
  /** Open Shares Accounts Columns */
  openSharesColumns: string[] = [
    'Account No',
    'Share Account',
    'Approved Shares',
    'Pending For Approval Shares',
    'Actions',
  ];
  /** Closed Shares Accounts Columns */
  closedSharesColumns: string[] = [
    'Account No',
    'Share Account',
    'Approved Shares',
    'Pending For Approval Shares',
    'Closed Date',
  ];
  /** Upcoming Charges Columns */
  upcomingChargesColumns: string[] = ['Name', 'Due as of', 'Due', 'Paid', 'Waived', 'Outstanding', 'Actions'];
  /** Collaterals Column */
  collateralsColumns: string[] = ['ID', 'Name', 'Quantity', 'Total Value', 'Total Collateral Value'];

  /** Client Account Data */
  clientAccountData: any;
  /** Loan Accounts Data */
  loanAccounts: any;
  /** Savings Accounts Data */
  savingAccounts: any;
  /** Shares Accounts Data */
  shareAccounts: any;
  /** Upcoming Charges Data */
  upcomingCharges: any;
  /** Client Summary Data */
  clientSummary: any;
  summaryLoading = false;
  summaryError = '';
  summaryRetryAllowed = true;
  /** Collaterals Data */
  collaterals: any;

  /** Client Id */
  clientid: any;
  private routeSubscription: Subscription;
  private summaryRequest: Subscription;
  private recordsDialog: MatDialogRef<ClientRecordsDialogComponent>;

  /**
   * @param {ActivatedRoute} route Activated Route
   * @param {ClientsService} clientService Clients Service
   * @param {Router} router Router
   */
  constructor(
    private route: ActivatedRoute,
    private clientService: ClientsService,
    private router: Router,
    private dialog: MatDialog,
  ) {}

  ngOnInit() {
    this.routeSubscription = this.route.data.subscribe(
      (data: { clientAccountsData: any; clientChargesData: any; clientSummary: any; clientCollateralData: any }) => {
        this.clientAccountData = data.clientAccountsData;
        this.savingAccounts = data.clientAccountsData.savingsAccounts || [];
        this.loanAccounts = data.clientAccountsData.loanAccounts || [];
        this.shareAccounts = data.clientAccountsData.shareAccounts || [];
        this.upcomingCharges = data.clientChargesData.pageItems;
        this.collaterals = data.clientCollateralData;
        this.clientid = this.route.parent.snapshot.params['clientId'];
        this.loadSummary();
      },
    );
  }

  ngOnDestroy() {
    this.routeSubscription?.unsubscribe();
    this.summaryRequest?.unsubscribe();
    this.recordsDialog?.close();
  }

  loadSummary() {
    this.summaryRequest?.unsubscribe();
    this.clientSummary = null;
    this.summaryLoading = true;
    this.summaryError = '';
    this.summaryRetryAllowed = true;
    this.summaryRequest = this.clientService.getClientSummary(this.clientid).subscribe({
      next: (data: any) => {
        const summary = Array.isArray(data) ? data[0] : null;
        const keys = ['loanCycle', 'activeLoans', 'lastLoanAmount', 'activeSavings', 'totalSavings'];
        if (
          summary &&
          keys.every(
            (key) =>
              summary[key] !== null &&
              summary[key] !== undefined &&
              summary[key] !== '' &&
              Number.isFinite(Number(summary[key])),
          )
        ) {
          this.clientSummary = summary;
        } else {
          this.summaryError = 'Performance figures are unavailable for this client.';
        }
        this.summaryLoading = false;
      },
      error: (error) => {
        this.summaryLoading = false;
        this.summaryRetryAllowed = error.status !== 403;
        this.summaryError =
          error.status === 403
            ? 'You do not have access to this performance summary.'
            : 'Unable to load performance figures. Please try again.';
      },
    });
  }

  openChargesOverview() {
    this.openRecords({ title: 'Charges overview', clientId: this.clientid, kind: 'charges' });
  }

  openClosedAccounts(kind: ClientRecordsDialogData['kind']) {
    const filter = new AccountsFilterPipe();
    const types: { [kind: string]: { title: string; rows: any[]; type: string; subtype: string | null } } = {
      loan: { title: 'Closed loan accounts', rows: this.loanAccounts, type: 'loan', subtype: null },
      savings: { title: 'Closed savings accounts', rows: this.savingAccounts, type: 'saving', subtype: 'isSavings' },
      fixed: { title: 'Closed fixed deposit accounts', rows: this.savingAccounts, type: 'saving', subtype: 'isFixed' },
      recurring: {
        title: 'Closed recurring deposit accounts',
        rows: this.savingAccounts,
        type: 'saving',
        subtype: 'isRecurring',
      },
      shares: { title: 'Closed share accounts', rows: this.shareAccounts, type: 'share', subtype: null },
    };
    const group = types[kind];
    if (!group) {
      return;
    }
    this.openRecords({
      title: group.title,
      clientId: this.clientid,
      kind,
      records: filter.transform(group.rows || [], group.type, 'closed', group.subtype),
    });
  }

  private openRecords(data: ClientRecordsDialogData) {
    this.recordsDialog?.close();
    this.recordsDialog = this.dialog.open(ClientRecordsDialogComponent, {
      data,
      width: '1100px',
      maxWidth: 'calc(100vw - 32px)',
      maxHeight: '90vh',
      panelClass: 'bancro-records-dialog',
      ariaLabelledBy: 'client-records-title',
      autoFocus: 'dialog',
      restoreFocus: true,
    });
  }

  /**
   * Waive Charge.
   * @param chargeId Selected Charge Id.
   * @param clientId Selected Client Id.
   */
  waiveCharge(chargeId: string, clientId: string) {
    if (this.waiverOpen) {
      return;
    }
    const charge = (this.upcomingCharges || []).find((item: any) => String(item.id) === String(chargeId));
    this.waiverOpen = true;
    this.dialog
      .open(FormDialogComponent, {
        data: {
          title: 'Waive customer charge',
          description: `Customer ${clientId}  -  ${charge?.name || 'Charge ' + chargeId}  -  Outstanding ${
            charge?.amountOutstanding ?? charge?.amount ?? 'see charge details'
          }. This waives the outstanding charge.`,
          formfields: [],
          layout: { addButtonText: 'Confirm waiver' },
          onSubmit: () => this.clientService.waiveClientCharge({ clientId: String(clientId), resourceType: chargeId }),
        },
      })
      .afterClosed()
      .subscribe((result: any) => {
        this.waiverOpen = false;
        if (result?.data) {
          this.waiverNotice = 'Charge waiver submitted successfully. Review the refreshed charge status.';
          this.getChargeData(clientId);
        }
      });
  }

  /**
   * Get Charge Data.
   * @param clientId Selected Client Id.
   */
  getChargeData(clientId: string) {
    this.clientService.getClientChargesData(clientId).subscribe((data: any) => {
      this.upcomingCharges = data.pageItems;
    });
  }

  /**
   * Stops the propagation to view pages.
   * @param $event Mouse Event
   */
  routeEdit($event: MouseEvent) {
    $event.stopPropagation();
  }

  /**
   * @param {any} loanId Loan Id
   */
  routeTransferFund(loanId: any) {
    const queryParams: any = { loanId: loanId, accountType: 'fromloans' };
    this.router.navigate(['../', 'loans-accounts', loanId, 'transfer-funds', 'make-account-transfer'], {
      relativeTo: this.route,
      queryParams: queryParams,
    });
  }
}
