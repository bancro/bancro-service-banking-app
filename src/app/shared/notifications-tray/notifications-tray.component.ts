import { NotificationNavigationService } from 'app/notifications/notification-navigation.service';
import {
  Component,
  OnInit,
  OnDestroy,
  HostListener,
  ElementRef,
  ViewChild,
  ChangeDetectionStrategy,
} from '@angular/core';
import { forkJoin, Subject } from 'rxjs';
import { takeUntil } from 'rxjs/operators';
import { NotificationsService } from 'app/notifications/notifications.service';

@Component({
  selector: 'mifosx-notifications-tray',
  templateUrl: './notifications-tray.component.html',
  styleUrls: ['./notifications-tray.component.scss'],
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: false,
})
export class NotificationsTrayComponent implements OnInit, OnDestroy {
  @ViewChild('notificationTrigger') notificationTrigger: ElementRef<HTMLButtonElement>;
  readNotifications: any[] = [];
  displayedReadNotifications: any[] = [];
  unreadNotifications: any[] = [];
  loading = false;
  loadError = false;
  readError = false;
  trayOpen = false;
  timer: ReturnType<typeof setTimeout>;
  private destroyed = new Subject<void>();
  routeMap: any = {
    client: '/clients/',
    group: '/groups/',
    loan: '/loans-accounts/',
    center: '/centers/',
    shareAccount: '/shares-accounts/',
    fixedDeposit: '/fixed-deposits-accounts/',
    recurringDepositAccount: '/recurringdeposits/',
    savingsAccount: '/savings-accounts/',
    shareProduct: '/products/share-products/',
    loanProduct: '/products/loan-products/',
  };

  constructor(
    public notificationsService: NotificationsService,
    private element: ElementRef<HTMLElement>,
    public navigation: NotificationNavigationService,
  ) {}
  navigationError = '';
  openAccount(notification: any): void {
    this.navigationError = '';
    this.navigation.open(
      notification,
      () =>
        (this.navigationError =
          'Notifications / Open account: this record is unavailable or outside your access. Refresh the list or contact your administrator.'),
    );
  }
  ngOnInit() {
    this.refresh();
    this.scheduleRefresh();
  }
  ngOnDestroy() {
    clearTimeout(this.timer);
    this.destroyed.next();
    this.destroyed.complete();
  }

  refresh() {
    if (this.loading) {
      return;
    }
    this.loading = true;
    this.loadError = false;
    forkJoin([this.notificationsService.getNotifications(true), this.notificationsService.getNotifications(false)])
      .pipe(takeUntil(this.destroyed))
      .subscribe(
        (response: any[]) => {
          this.readNotifications = response[0].pageItems || [];
          this.unreadNotifications = response[1].pageItems || [];
          this.setNotifications();
          this.loading = false;
        },
        () => {
          this.loadError = true;
          this.loading = false;
        },
      );
  }

  private scheduleRefresh() {
    this.timer = setTimeout(() => {
      this.refresh();
      this.scheduleRefresh();
    }, 60000);
  }
  setNotifications() {
    const seen = new Set<string>();
    const unique = (items: any[]) =>
      items.filter((item) => {
        if (item.id == null) {
          return true;
        }
        const key = String(item.id);
        if (seen.has(key)) {
          return false;
        }
        seen.add(key);
        return true;
      });
    this.unreadNotifications = unique(this.unreadNotifications);
    this.readNotifications = unique(this.readNotifications);
    this.displayedReadNotifications = this.readNotifications.slice(0, Math.max(0, 9 - this.unreadNotifications.length));
  }
  notificationTime(value: unknown): string {
    if (typeof value !== 'string' || !value.trim()) {
      return 'Time unavailable';
    }
    const normalized = value
      .trim()
      .replace(' ', 'T')
      .replace(/(\.\d{3})\d+/, '$1');
    const date = new Date(normalized);
    if (!Number.isFinite(date.getTime())) {
      return 'Time unavailable';
    }
    return new Intl.DateTimeFormat('en-GB', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
      hourCycle: 'h23',
    }).format(date);
  }
  get unreadCountLabel(): string {
    return this.unreadNotifications.length > 99 ? '99+' : String(this.unreadNotifications.length);
  }

  toggleTray() {
    if (this.trayOpen) {
      this.closeTray();
    } else {
      this.trayOpen = true;
    }
  }
  closeTray(restoreFocus: boolean = false) {
    if (!this.trayOpen) {
      return;
    }
    this.trayOpen = false;
    if (restoreFocus) {
      this.notificationTrigger.nativeElement.focus();
    }
    if (!this.loading && !this.loadError && this.unreadNotifications.length) {
      this.menuClosed();
    }
  }
  menuClosed() {
    this.readError = false;
    const readIds = new Set(this.unreadNotifications.map((item) => item.id));
    this.notificationsService
      .updateNotifications()
      .pipe(takeUntil(this.destroyed))
      .subscribe(
        () => {
          this.readNotifications = this.unreadNotifications
            .filter((item) => readIds.has(item.id))
            .concat(this.readNotifications);
          this.unreadNotifications = this.unreadNotifications.filter((item) => !readIds.has(item.id));
          this.setNotifications();
        },
        () => {
          this.readError = true;
        },
      );
  }
  trayFocusOut(event: FocusEvent) {
    if (event.relatedTarget && !this.element.nativeElement.contains(event.relatedTarget as Node)) {
      this.closeTray();
    }
  }
  @HostListener('document:click', ['$event'])
  outsideClick(event: MouseEvent) {
    if (!this.element.nativeElement.contains(event.target as Node)) {
      this.closeTray();
    }
  }
}
