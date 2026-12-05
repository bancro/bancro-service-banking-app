import {
  Component,
  OnInit,
  OnDestroy,
  Input,
  EventEmitter,
  Output,
  HostListener,
  ViewChild,
  ElementRef,
} from '@angular/core';
import { MatSidenav } from '@angular/material/sidenav';
import { BreakpointObserver, Breakpoints } from '@angular/cdk/layout';
import { Router } from '@angular/router';
import { Subscription } from 'rxjs';
import { AuthenticationService } from '../../authentication/authentication.service';

@Component({
  selector: 'mifosx-toolbar',
  templateUrl: './toolbar.component.html',
  styleUrls: ['./toolbar.component.scss'],
})
export class ToolbarComponent implements OnInit, OnDestroy {
  @Input() sidenav: MatSidenav;
  @Output() collapse = new EventEmitter<boolean>();
  @ViewChild('accountTrigger') accountTrigger: ElementRef<HTMLButtonElement>;
  @Input() sidenavCollapsed = false;
  username = 'User';
  officeName = '';
  accountMenuOpen = false;
  private breakpointSubscription: Subscription;

  constructor(
    private breakpointObserver: BreakpointObserver,
    private router: Router,
    private authenticationService: AuthenticationService,
  ) {}

  get greeting(): string {
    const hour = new Date().getHours();
    return hour < 12 ? 'Good morning' : hour < 17 ? 'Good afternoon' : 'Good evening';
  }

  get initials(): string {
    return this.username
      .trim()
      .split(/\s+/)
      .slice(0, 2)
      .map((part) => part.charAt(0))
      .join('')
      .toUpperCase();
  }

  ngOnInit() {
    const credentials = this.authenticationService.getCredentials();
    this.username = credentials?.staffDisplayName || credentials?.username || 'User';
    this.officeName = credentials?.officeName || '';
    this.breakpointSubscription = this.breakpointObserver.observe(Breakpoints.Handset).subscribe((result) => {
      if (result.matches && this.sidenavCollapsed) {
        this.toggleSidenavCollapse(false);
      }
    });
  }

  ngOnDestroy() {
    this.breakpointSubscription?.unsubscribe();
  }
  toggleSidenav() {
    this.sidenav?.toggle();
  }
  toggleSidenavCollapse(collapsed?: boolean) {
    this.sidenavCollapsed = collapsed === undefined ? !this.sidenavCollapsed : collapsed;
    this.collapse.emit(this.sidenavCollapsed);
  }
  closeAccountMenu(restoreFocus: boolean = false) {
    this.accountMenuOpen = false;
    if (restoreFocus) {
      this.accountTrigger.nativeElement.focus();
    }
  }
  accountFocusOut(event: FocusEvent) {
    if (event.relatedTarget && !(event.currentTarget as HTMLElement).contains(event.relatedTarget as Node)) {
      this.closeAccountMenu();
    }
  }
  @HostListener('document:click', ['$event'])
  closeAccountOnOutsideClick(event: MouseEvent) {
    if (!(event.target as Element).closest('.toolbar-account')) {
      this.closeAccountMenu();
    }
  }
  logout() {
    this.closeAccountMenu();
    this.authenticationService.logout().subscribe(() => this.router.navigate(['/login'], { replaceUrl: true }));
  }
  help() {
    window.open(
      'https://mifosforge.jira.com/wiki/spaces/docs/pages/52035622/User+Manual',
      '_blank',
      'noopener,noreferrer',
    );
  }
}
