import { readRecentPages } from '../../utils/recent-pages';
/** Angular Imports */
import { Component, OnInit, OnDestroy, Input, Output, EventEmitter } from '@angular/core';
import { MatDialog } from '@angular/material/dialog';
import { NavigationEnd, Router } from '@angular/router';
import { Subscription } from 'rxjs';

/** Custom Components */
import { KeyboardShortcutsDialogComponent } from 'app/shared/keyboard-shortcuts-dialog/keyboard-shortcuts-dialog.component';

/** Custom Services */
import { AuthenticationService } from '../../authentication/authentication.service';

/** Custom Imports */
import { NavigationItem, navigationItems } from './navigation-items';

import { frequentActivities } from './frequent-activities';

/**
 * Sidenav component.
 */
@Component({
  selector: 'mifosx-sidenav',
  templateUrl: './sidenav.component.html',
  styleUrls: ['./sidenav.component.scss'],
})
export class SidenavComponent implements OnInit, OnDestroy {
  /** True if sidenav is in collapsed state. */
  @Input() sidenavCollapsed: boolean;
  @Output() expandNavigation = new EventEmitter<void>();
  @Output() navigationSelected = new EventEmitter<void>();
  visibleNavigation: NavigationItem[] = [];
  openSection = '';
  private routeSubscription: Subscription;

  /** Username of authenticated user. */
  username: string;
  officeName: string;
  /** Array of all user activities */
  userActivity: string[];
  /** Mapped Activites */
  mappedActivities: any[] = [];
  /** Collection of possible frequent activities */
  frequentActivities: any[] = frequentActivities;
  activeSection = 'workspace';
  reportsOpenState = true;

  /**
   * @param {Router} router Router for navigation.
   * @param {MatDialog} dialog Mat Dialog
   * @param {AuthenticationService} authenticationService Authentication Service.
   */
  constructor(
    private router: Router,
    public dialog: MatDialog,
    private authenticationService: AuthenticationService,
  ) {
    this.userActivity = readRecentPages(this.authenticationService.getCredentials()?.userId);
  }

  /**
   * Sets the username of the authenticated user.
   */
  ngOnInit() {
    const credentials = this.authenticationService.getCredentials();
    this.username = credentials?.staffDisplayName || credentials?.username || 'User';
    this.officeName = credentials?.officeName || '';
    const permissions = credentials?.permissions || [];
    const permitted = (item: NavigationItem) => {
      const required = item.anyPermissions || (item.permission ? [item.permission] : []);
      return (
        !required.length ||
        permissions.includes('ALL_FUNCTIONS') ||
        required.some(
          (permission) =>
            permissions.includes(permission) ||
            (permission.startsWith('READ_') && permissions.includes('ALL_FUNCTIONS_READ')),
        )
      );
    };
    this.visibleNavigation = navigationItems
      .filter(permitted)
      .map((item) => ({ ...item, children: item.children?.filter(permitted) }))
      .filter((item) => !item.children || item.children.length > 0);
    this.setMappedAcitivites();
    this.syncSectionWithRoute(this.router.url);
    this.openSection = this.activeSection;
    this.routeSubscription = this.router.events.subscribe((event: any) => {
      if (event instanceof NavigationEnd) {
        this.syncSectionWithRoute(event.urlAfterRedirects || event.url);
        this.openSection = this.activeSection;
      }
    });
  }

  selectSection(section: string) {
    this.openSection = this.openSection === section && !this.sidenavCollapsed ? '' : section;
    if (this.sidenavCollapsed) {
      this.expandNavigation.emit();
    }
  }

  ngOnDestroy(): void {
    this.routeSubscription?.unsubscribe();
  }

  toggleReports() {
    this.reportsOpenState = !this.reportsOpenState;
  }

  isReportsRoute() {
    return (
      this.router.url.startsWith('/reports') ||
      this.router.url.startsWith('/xbrl') ||
      this.router.url.startsWith('/cbn-credit-return')
    );
  }

  private syncSectionWithRoute(url: string) {
    const path = url.split(/[?#]/)[0];
    let longest = 0;
    this.activeSection = 'workspace';
    this.visibleNavigation.forEach((item) => {
      (item.children || [item]).forEach((child) => {
        if (child.path && (path === child.path || path.startsWith(child.path + '/')) && child.path.length > longest) {
          longest = child.path.length;
          this.activeSection = item.id;
        }
      });
    });
    if (!longest && /^\/(loans|savings|deposits|shares)/.test(path)) {
      this.activeSection = 'customer';
    }
  }

  /**
   * Logs out the authenticated user and redirects to login page.
   */
  logout() {
    this.authenticationService.logout().subscribe(() => this.router.navigate(['/login'], { replaceUrl: true }));
  }

  /**
   * Opens Mifos JIRA Wiki page.
   */
  help() {
    window.open(
      'https://mifosforge.jira.com/wiki/spaces/docs/pages/52035622/User+Manual',
      '_blank',
      'noopener,noreferrer',
    );
  }

  /**
   * Opens Keyboard shortcuts dialog.
   */
  showKeyboardShortcuts() {
    const dialogRef = this.dialog.open(KeyboardShortcutsDialogComponent);
    dialogRef.afterClosed().subscribe((response: any) => {});
  }

  /**
   * Returns top three frequent activities.
   */
  getFrequentActivities() {
    const frequencyCounts: any = {};
    let index = (this.userActivity || []).length;
    while (index) {
      frequencyCounts[this.userActivity[--index]] = (frequencyCounts[this.userActivity[index]] || 0) + 1;
    }
    const frequencyCountsArray = Object.entries(frequencyCounts);
    const topThreeFrequentActivities = frequencyCountsArray
      .sort((a: any, b: any) => b[1] - a[1])
      .map((entry: any[]) => entry[0])
      .filter((activity: string) => !['/', '/login', '/home', '/dashboard'].includes(activity))
      .slice(0, 3);
    return topThreeFrequentActivities;
  }

  /**
   * Maps frequently accessed urls to button objects.
   */
  setMappedAcitivites() {
    const activities: string[] = this.getFrequentActivities();
    activities.forEach((activity: string) => {
      if (activity.includes('/clients')) {
        this.pushActivity('/clients');
      } else if (activity.includes('/groups')) {
        this.pushActivity('/groups');
      } else if (activity.includes('/centers')) {
        this.pushActivity('/centers');
      } else if (activity.includes('/accounting')) {
        this.pushActivity('/accounting');
      } else if (activity.includes('/reports')) {
        this.pushActivity('/reports');
      } else if (activity.includes('/users')) {
        this.pushActivity('/users');
      } else if (activity.includes('/organization')) {
        this.pushActivity('/organization');
      } else if (activity.includes('/system')) {
        this.pushActivity('/system');
      } else if (activity.includes('/products')) {
        this.pushActivity('/products');
      } else if (activity.includes('/templates')) {
        this.pushActivity('/templates');
      } else if (activity.includes('/self-service')) {
        this.pushActivity('/self-service');
      } else if (activity.includes('/data-import')) {
        this.pushActivity('/data-import');
      }
    });
    this.mappedActivities.reverse();
  }

  /**
   * Pushes activity to mapped activities
   * @param {string} path Activity Path
   */
  pushActivity(path: string) {
    const activity = this.frequentActivities.find((entry: any) => entry.path === path);
    if (!this.mappedActivities.includes(activity)) {
      this.mappedActivities.push(activity);
    }
  }
}
