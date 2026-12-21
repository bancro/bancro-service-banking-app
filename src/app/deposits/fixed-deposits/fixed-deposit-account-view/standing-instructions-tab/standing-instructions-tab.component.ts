import { finalize } from 'rxjs/operators';
/** Angular Imports */
import { Component, OnInit, ViewChild, ChangeDetectionStrategy } from '@angular/core';
import { MatDialog } from '@angular/material/dialog';
import { MatTableDataSource, MatTable } from '@angular/material/table';
import { ActivatedRoute } from '@angular/router';

/** Custom Services */
import { FixedDepositsService } from 'app/deposits/fixed-deposits/fixed-deposits.service';
import { AccountTransfersService } from 'app/account-transfers/account-transfers.service';
import { SettingsService } from 'app/settings/settings.service';

/** Dialog Components */
import { DeleteDialogComponent } from 'app/shared/delete-dialog/delete-dialog.component';

/**
 * Fixed Deposits Standing Instructions Tab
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

  /** Fixed Deposits Data */
  fixedDepositsData: any;
  /** Instructions Data */
  instructionsData: any[];
  /** Data source for instructions table. */
  dataSource = new MatTableDataSource();
  /** Columns to be displayed in instructions table. */
  displayedColumns: string[] = ['client', 'fromAccount', 'beneficiary', 'toAccount', 'amount', 'validity', 'actions'];

  /** Instruction Table Reference */
  @ViewChild('instructionsTable', { static: true }) instructionTableRef: MatTable<Element>;

  /**
   * Retrieves Fixed Deposits Account Data from `resolve`.
   * @param {ActivatedRoute} route Activated Route.
   * @param {FixedDepositsService} fixedDepositsService FixedDepositsService
   * @param {MatDialog} dialog Mat Dialog
   * @param {AccountTransfersService} accountTransfersService Accounts Transfer Service
   * @param {SettingsService} settingsService Settings Service
   */
  constructor(
    private route: ActivatedRoute,
    private fixedDepositsService: FixedDepositsService,
    private dialog: MatDialog,
    private accountTransfersService: AccountTransfersService,
    private settingsService: SettingsService,
  ) {
    this.route.parent.data.subscribe((data: { fixedDepositsAccountData: any }) => {
      this.fixedDepositsData = data.fixedDepositsAccountData;
    });
  }

  ngOnInit() {
    this.getStandingInstructions();
  }

  /**
   * Retrieves standing instructions and initializes instructions table.
   */
  getStandingInstructions() {
    const clientId = this.fixedDepositsData.clientId;
    const clientName = this.fixedDepositsData.clientName;
    const accountId = this.fixedDepositsData.id;
    const locale = this.settingsService.language.code;
    const dateFormat = this.settingsService.dateFormat;
    this.fixedDepositsService
      .getStandingInstructions(clientId, clientName, accountId, locale, dateFormat)
      .subscribe((response: any) => {
        this.instructionsData = response.pageItems;
        this.dataSource.data = this.instructionsData;
      });
  }

  /**
   * Deletes a standing instruction
   * @param {any} instructionId Instruction Id
   */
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
