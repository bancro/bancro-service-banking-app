import { Component, Inject, OnDestroy, OnInit, ChangeDetectionStrategy } from '@angular/core';
import { MAT_DIALOG_DATA, MatDialogRef } from '@angular/material/dialog';
import { PageEvent } from '@angular/material/paginator';
import { Subscription } from 'rxjs';
import { ClientsService } from '../../clients.service';

export interface ClientRecordsDialogData {
  title: string;
  clientId: string;
  kind: 'loan' | 'savings' | 'fixed' | 'recurring' | 'shares' | 'charges';
  records?: any[];
}

/** Read-only customer records: account associations are complete; charges are server paged. */
@Component({
  selector: 'mifosx-client-records-dialog',
  templateUrl: './client-records-dialog.component.html',
  styleUrls: ['./client-records-dialog.component.scss'],
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: false,
})
export class ClientRecordsDialogComponent implements OnInit, OnDestroy {
  records: any[] = [];
  total = 0;
  pageSize = 10;
  pageIndex = 0;
  loading = false;
  error = '';
  private request: Subscription;

  constructor(
    @Inject(MAT_DIALOG_DATA) public data: ClientRecordsDialogData,
    public dialogRef: MatDialogRef<ClientRecordsDialogComponent>,
    private clientsService: ClientsService,
  ) {}

  ngOnInit() {
    this.load();
  }
  ngOnDestroy() {
    this.request?.unsubscribe();
  }

  load() {
    this.request?.unsubscribe();
    this.error = '';
    if (this.data.kind !== 'charges') {
      const rows = this.data.records || [];
      this.total = rows.length;
      this.records = rows.slice(this.pageIndex * this.pageSize, (this.pageIndex + 1) * this.pageSize);
      return;
    }
    this.loading = true;
    this.records = [];
    this.request = this.clientsService
      .getClientChargesPage(this.data.clientId, this.pageIndex * this.pageSize, this.pageSize)
      .subscribe({
        next: (page: any) => {
          this.records = page.pageItems || [];
          this.total = page.totalFilteredRecords;
          this.loading = false;
        },
        error: (error) => {
          this.loading = false;
          this.error =
            error.status === 403
              ? 'You do not have access to these charges.'
              : 'Unable to load charges. Please try again.';
        },
      });
  }

  changePage(event: PageEvent) {
    this.pageIndex = event.pageIndex;
    this.pageSize = event.pageSize;
    this.load();
  }

  recordLink(row: any): any[] {
    const base = ['/clients', this.data.clientId];
    switch (this.data.kind) {
      case 'loan':
        return [...base, 'loans-accounts', row.id, 'general'];
      case 'savings':
        return [...base, 'savings-accounts', row.id, 'transactions'];
      case 'fixed':
        return [...base, 'fixed-deposits-accounts', row.id, 'interest-rate-chart'];
      case 'recurring':
        return [...base, 'recurringdeposits', row.id, 'interest-rate-chart'];
      case 'shares':
        return [...base, 'shares-accounts', row.id, 'transactions'];
      default:
        return [...base, 'charges', row.id];
    }
  }
}
