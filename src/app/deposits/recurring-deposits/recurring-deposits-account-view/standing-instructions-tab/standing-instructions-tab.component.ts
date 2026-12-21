import { finalize } from 'rxjs/operators';
/** Angular Imports */
import { Component, OnInit, ViewChild, ChangeDetectionStrategy } from '@angular/core';
import { MatDialog } from '@angular/material/dialog';
import { MatTableDataSource, MatTable } from '@angular/material/table';
import { ActivatedRoute } from '@angular/router';

/** Custom Services */
import { RecurringDepositsService } from 'app/deposits/recurring-deposits/recurring-deposits.service';
import { AccountTransfersService } from 'app/account-transfers/account-transfers.service';
import { SettingsService } from 'app/settings/settings.service';

/** Dialog Components */
import { DeleteDialogComponent } from 'app/shared/delete-dialog/delete-dialog.component';

/**
 * Recurring Deposits Standing Instructions Tab
 */
@Component({
  selector: 'mifosx-standing-instructions-tab',
  templateUrl: './standing-instructions-tab.component.html',
  styleUrls: ['./standing-instructions-tab.component.scss'],
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: false,
})
export class StandingInstructionsTabComponent implements OnInit {
  deletingIds = new Set<number>();
  actionError = '';

  /** Recurring Deposits Data */
  recurringDepositsData: any;
  /** Instructions Data */
  instructionsData: any[];
  /** Data source for instructions table. */
  dataSource = new MatTableDataSource();
  /** Columns to be displayed in instructions table. */
  displayedColumns: string[] = ['client', 'fromAccount', 'beneficiary', 'toAccount', 'amount', 'validity', 'actions'];

  /** Instruction Table Reference */
  @ViewChild('instructionsTable', { static: true }) instructionTableRef: MatTable<Element>;

  /**
   * Retrieves Recurring Deposits Account Data from `resolve`.
   * @param {ActivatedRoute} route Activated Route.
   */
  constructor(
    private route: ActivatedRoute,
    private recurringDepositsService: RecurringDepositsService,
    private dialog: MatDialog,
    private accountTransfersService: AccountTransfersService,
    private settingsService: SettingsService,
  ) {
    this.route.parent.data.subscribe((data: { recurringDepositsAccountData: any }) => {
      this.recurringDepositsData = data.recurringDepositsAccountData;
    });
  }

  ngOnInit() {
    this.getStandingInstructions();
  }

  /**
   * Retrieves standing instructions and initializes instructions table.
   */
  getStandingInstructions() {
    const clientId = this.recurringDepositsData.clientId;
    const clientName = this.recurringDepositsData.clientName;
    const accountId = this.recurringDepositsData.id;
    const locale = this.settingsService.language.code;
    const dateFormat = this.settingsService.dateFormat;
    this.recurringDepositsService
      .getStandingInstructions(clientId, clientName, accountId, locale, dateFormat)
      .subscribe((response: any) => {
        this.instructionsData = response.pageItems;
        this.dataSource.data = this.instructionsData;
      });
  }

  deleteStandingInstruction(instructionId: number) {
    if (this.deletingIds.has(instructionId)) {
      return;
    }
    const deleteStandingInstructionDialogRef = this.dialog.open(DeleteDialogComponent, {
      data: { deleteContext: `standing instruction id: ${instructionId}` },
    });
    deleteStandingInstructionDialogRef.afterClosed().subscribe((response: any) => {
      if (response?.delete === true && !this.deletingIds.has(instructionId)) {
        this.deletingIds.add(instructionId);
        this.actionError = '';
        this.accountTransfersService
          .deleteStandingInstrucions(instructionId)
          .pipe(finalize(() => this.deletingIds.delete(instructionId)))
          .subscribe({
            next: () => this.getStandingInstructions(),
            error: () =>
              (this.actionError = 'The standing instruction could not be deleted. Refresh before trying again.'),
          });
      }
    });
  }
}
