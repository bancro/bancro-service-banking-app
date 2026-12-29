import { MatDialog } from '@angular/material/dialog';
import { FormDialogComponent } from 'app/shared/form-dialog/form-dialog.component';
/** Angular Imports */
import { Component, OnInit, ChangeDetectionStrategy } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { ClientsService } from 'app/clients/clients.service';

/**
 * View Charge component.
 */
@Component({
  selector: 'mifosx-view-charge',
  templateUrl: './view-charge.component.html',
  styleUrls: ['./view-charge.component.scss'],
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: false,
})
export class ViewChargeComponent implements OnInit {
  waiverOpen = false;
  waiverNotice = '';
  /** Charge Data. */
  chargeData: any;
  /** Mat Table Column defs. */
  viewChargeTableColumns: string[] = ['id', 'officeName', 'type', 'transactionDate', 'amount', 'actions'];

  /**
   * Retrieves the selected job data from `resolve`.
   * @param {ActivatedRoute} route Activated Route.
   * @param {Router} router Router for navigation.
   */
  constructor(
    private route: ActivatedRoute,
    private router: Router,
    private clientService: ClientsService,
    private dialog: MatDialog,
  ) {
    this.route.data.subscribe((data: { clientChargeData: any }) => {
      this.chargeData = data.clientChargeData;
    });
  }

  ngOnInit() {}

  /**
   * Waive Charge.
   */
  waiveCharge() {
    if (this.waiverOpen) {
      return;
    }
    this.waiverOpen = true;
    this.dialog
      .open(FormDialogComponent, {
        data: {
          title: 'Waive customer charge',
          description: `Customer ${this.chargeData.clientId}  -  ${
            this.chargeData.name || 'Charge ' + this.chargeData.id
          }  -  Outstanding ${
            this.chargeData.amountOutstanding ?? this.chargeData.amount
          }. This waives the outstanding charge.`,
          formfields: [],
          layout: { addButtonText: 'Confirm waiver' },
          onSubmit: () =>
            this.clientService.waiveClientCharge({
              clientId: this.chargeData.clientId,
              resourceType: this.chargeData.id,
            }),
        },
      })
      .afterClosed()
      .subscribe((result: any) => {
        this.waiverOpen = false;
        if (result?.data) {
          this.waiverNotice = 'Charge waiver submitted successfully. Review the refreshed charge status.';
          this.getChargeData();
        }
      });
  }

  /**
   * Undo Transaction.
   */
  undoTransaction(transactionId: any) {
    const transactionData = { clientId: this.chargeData.clientId.toString(), transactionId: transactionId };
    this.clientService.undoTransaction(transactionData).subscribe(() => {
      this.getChargeData();
    });
  }

  /**
   * Get Charge Data.
   */
  getChargeData() {
    this.clientService.getSelectedChargeData(this.chargeData.clientId, this.chargeData.id).subscribe((data: any) => {
      this.chargeData = data;
    });
  }

  /**
   * Delete Charge.
   */
  deleteCharge() {
    this.clientService.deleteCharge(this.chargeData.clientId, this.chargeData.id).subscribe(() => {
      this.router.navigate(['../../clients', this.chargeData.clientId, 'general']);
    });
  }
}
