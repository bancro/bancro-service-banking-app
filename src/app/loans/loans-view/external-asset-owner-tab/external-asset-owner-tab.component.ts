import { Component, OnInit, ChangeDetectionStrategy } from '@angular/core';
import { MatSnackBar } from '@angular/material/snack-bar';
import { MatDialog } from '@angular/material/dialog';
import { ActivatedRoute, Router } from '@angular/router';
import { ExternalAssetOwner } from 'app/loans/services/external-asset-owner';
import { ExternalAssetOwnerService } from 'app/loans/services/external-asset-owner.service';
import { CancelDialogComponent } from 'app/shared/cancel-dialog/cancel-dialog.component';

@Component({
  selector: 'mifosx-external-asset-owner-tab',
  templateUrl: './external-asset-owner-tab.component.html',
  styleUrls: ['./external-asset-owner-tab.component.scss'],
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: false,
})
export class ExternalAssetOwnerTabComponent implements OnInit {
  defaultDate = '9999-12-31';
  loanTransfersData: any[] = [];
  historyTotal = 0;
  activeTransferData: any;
  loanTransferColumns: string[] = [
    'status',
    'effectiveFrom',
    'ownerExternalId',
    'transferExternalId',
    'settlementDate',
    'purchasePriceRatio',
    'actions',
  ];

  currentItem: any;
  cancelling = false;
  actionError = '';
  existActiveTransfer = false;

  constructor(
    private route: ActivatedRoute,
    private router: Router,
    private dialog: MatDialog,
    private externalAssetOwner: ExternalAssetOwner,
    private externalAssetOwnerService: ExternalAssetOwnerService,
    private snackBar: MatSnackBar,
  ) {
    this.route.data.subscribe((data: { loanTransfersData: any; activeTransferData: any }) => {
      this.loanTransfersData = data.loanTransfersData.empty ? [] : data.loanTransfersData.content;
      this.historyTotal = data.loanTransfersData.totalElements || this.loanTransfersData.length;
      this.activeTransferData = data.activeTransferData || null;
      this.existActiveTransfer = data.activeTransferData && data.activeTransferData.transferId != null;
    });
  }

  ngOnInit(): void {
    this.currentItem = null;
    if (this.loanTransfersData.length > 0) {
      this.currentItem = this.loanTransfersData[this.loanTransfersData.length - 1];
    }
  }

  itemCurrentStatus(item: any): string {
    return this.externalAssetOwner.itemCurrentStatus(item);
  }

  itemStatus(status: string): string {
    return this.externalAssetOwner.itemStatus(status);
  }

  isPending(item: any): boolean {
    return this.externalAssetOwner.isPending(item);
  }

  isPendingOrCanceled(item: any): boolean {
    return this.externalAssetOwner.isPendingOrCanceled(item);
  }

  isBuyBackPending(item: any): boolean {
    return this.externalAssetOwner.isBuyBackPending(item);
  }

  canBeCancelled(): boolean {
    return this.externalAssetOwner.validateStatus(this.currentItem, 'PENDING');
  }

  canBeSold(): boolean {
    return this.externalAssetOwner.canBeSold(this.currentItem);
  }

  canBeBuyed(): boolean {
    return this.externalAssetOwner.validateStatus(this.currentItem, 'ACTIVE');
  }

  saleLoan(): void {
    this.router.navigate(['../actions/Sell Loan'], { relativeTo: this.route });
  }

  cancelSaleLoan(): void {
    if (this.cancelling || !this.canBeCancelled()) {
      return;
    }
    const deleteDataTableDialogRef = this.dialog.open(CancelDialogComponent, {
      data: { cancelContext: `the Asset Transfer with the Owner External Id ${this.currentItem.owner.externalId} ` },
    });
    deleteDataTableDialogRef.afterClosed().subscribe((response: any) => {
      if (response?.cancel && !this.cancelling) {
        this.cancelling = true;
        this.actionError = '';
        const payload: any = {
          transferExternalId: this.currentItem.transferExternalId,
        };
        this.externalAssetOwnerService
          .executeExternalAssetOwnerTransferCommand(this.currentItem.transferId, payload, 'cancel')
          .subscribe({
            next: (result: any) => {
              this.cancelling = false;
              this.snackBar.open(
                result?.resourceId && !result?.rollbackTransaction
                  ? 'Loan sale cancelled.'
                  : 'Loan sale cancellation submitted for approval.',
                'Close',
                { duration: 5000 },
              );
              this.reload();
            },
            error: () => {
              this.cancelling = false;
              this.actionError =
                'Loans / Cancel loan sale: Cancellation failed. Refresh the transfer history and check that this is the latest pending sale before trying again.';
            },
          });
      }
    });
  }

  buyBackLoan(): void {
    this.router.navigate(['../actions/Buy Back Loan'], { relativeTo: this.route });
  }

  routeJournalEntry(ev: MouseEvent): void {
    ev.stopPropagation();
  }

  reload() {
    const url: string = this.router.url;
    this.router.navigateByUrl(`/`, { skipLocationChange: true }).then(() => this.router.navigate([url]));
  }
}
