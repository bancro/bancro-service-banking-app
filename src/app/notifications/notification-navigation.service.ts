import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Router } from '@angular/router';
import { Observable, throwError } from 'rxjs';
import { map } from 'rxjs/operators';

@Injectable({ providedIn: 'root' })
export class NotificationNavigationService {
  constructor(
    private http: HttpClient,
    private router: Router,
  ) {}
  readonly accounts: Record<string, [string, string]> = {
    savingsAccount: ['savingsaccounts', 'savings-accounts'],
    loan: ['loans', 'loans-accounts'],
    fixedDeposit: ['fixeddepositaccounts', 'fixed-deposits-accounts'],
    recurringDepositAccount: ['recurringdepositaccounts', 'recurringdeposits'],
    shareAccount: ['shareaccounts', 'shares-accounts'],
  };
  resolve(notification: any): Observable<any[]> {
    const kind = this.accounts[notification.objectType];
    if (!kind || !/^\d+$/.test(String(notification.objectId))) {
      return throwError(() => new Error('Unsupported account notification'));
    }
    return this.http.get<any>('/' + kind[0] + '/' + notification.objectId).pipe(
      map((account) => {
        const owner = account.clientId ? 'clients' : account.groupId ? 'groups' : null;
        if (!owner) {
          throw new Error('Account owner is unavailable');
        }
        return ['/' + owner, account.clientId || account.groupId, kind[1], notification.objectId];
      }),
    );
  }
  open(notification: any, failed: () => void): void {
    this.resolve(notification).subscribe({
      next: (commands) => {
        this.router.navigate(commands).catch(failed);
      },
      error: failed,
    });
  }
}
