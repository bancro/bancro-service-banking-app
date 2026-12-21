/** Angular Imports */
import { Location } from '@angular/common';
import { Component, OnDestroy, ChangeDetectionStrategy } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { Subject, of } from 'rxjs';
import { catchError, map, switchMap, takeUntil } from 'rxjs/operators';
import { ClientsService } from '../../clients/clients.service';

@Component({
  selector: 'mifosx-view-account-transfer',
  templateUrl: './view-account-transfer.component.html',
  styleUrls: ['./view-account-transfer.component.scss'],
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: false,
})
export class ViewAccountTransferComponent implements OnDestroy {
  viewAccountTransferData: any;
  destinationAccountUrl: string | null = null;
  private readonly destroyed = new Subject<void>();
  /**
   * Retrieves the view account transfer data from `resolve`.
   * @param {ActivatedRoute} route Activated Route.
   * @param {Location} location Location.
   */
  constructor(
    private route: ActivatedRoute,
    private location: Location,
    private clientsService: ClientsService,
  ) {
    this.route.data
      .pipe(
        switchMap((data: { viewAccountTransferData: any }) => {
          const transfer = data.viewAccountTransferData;
          this.viewAccountTransferData = transfer;
          this.destinationAccountUrl = null;
          const clientId = transfer?.toClient?.id;
          const accountId = transfer?.toAccount?.id;
          if (!clientId || !accountId) {
            return of(null);
          }
          const base = `/#/clients/${clientId}`;
          if (Number(transfer.toAccountType?.id) === 1) {
            return of(`${base}/loans-accounts/${accountId}/general`);
          }
          if (Number(transfer.toAccountType?.id) !== 2) {
            return of(null);
          }
          return this.clientsService.getClientAccountData(String(clientId)).pipe(
            map((accounts: any) => {
              const account = accounts?.savingsAccounts?.find((item: any) => String(item.id) === String(accountId));
              switch (Number(account?.depositType?.id)) {
                case 100:
                case 400:
                  return `${base}/savings-accounts/${accountId}/transactions`;
                case 200:
                  return `${base}/fixed-deposits-accounts/${accountId}`;
                case 300:
                  return `${base}/recurringdeposits/${accountId}`;
                default:
                  return null;
              }
            }),
            catchError(() => of(null)),
          );
        }),
        takeUntil(this.destroyed),
      )
      .subscribe((url) => (this.destinationAccountUrl = url));
  }

  transferToClient(toClient: any): string | null {
    return toClient?.id ? `/#/clients/${toClient.id}` : null;
  }

  ngOnDestroy(): void {
    this.destroyed.next();
    this.destroyed.complete();
  }

  goBack(): void {
    this.location.back();
  }
}
