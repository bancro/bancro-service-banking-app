/** Angular Imports */
import { Component, OnInit, OnDestroy, ChangeDetectionStrategy } from '@angular/core';
import { Router, ActivatedRoute } from '@angular/router';

/** rxjs Imports */
import { Subscription } from 'rxjs';

/** Custom Models */
import { Alert } from '../core/alert/alert.model';

/** Custom Services */
import { AlertService } from '../core/alert/alert.service';
import { AuthenticationService } from '../core/authentication/authentication.service';

/** Environment Imports */
import { environment } from '../../environments/environment';

/**
 * Login component.
 */
@Component({
  selector: 'mifosx-login',
  templateUrl: './login.component.html',
  styleUrls: ['./login.component.scss'],
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: false,
})
export class LoginComponent implements OnInit, OnDestroy {
  public environment = environment;

  /** True if password requires a reset. */
  resetPassword = false;
  /** True if user requires two factor authentication. */
  twoFactorAuthenticationRequired = false;
  /** Subscription to alerts. */
  alert$: Subscription;

  /**
   * @param {AlertService} alertService Alert Service.
   * @param {Router} router Router for navigation.
   * @param {AuthenticationService} authenticationService Authentication Service.
   */
  constructor(
    private alertService: AlertService,
    private router: Router,
    private authenticationService: AuthenticationService,
    private route: ActivatedRoute,
  ) {}

  /**
   * Subscribes to alert event of alert service.
   */
  ngOnInit() {
    this.alert$ = this.alertService.alertEvent.subscribe((alertEvent: Alert) => {
      const alertType = alertEvent.type;
      if (alertType === 'Login Challenge Cancelled') {
        this.resetPassword = false;
        this.twoFactorAuthenticationRequired = false;
      } else if (alertType === 'Password Expired') {
        this.twoFactorAuthenticationRequired = false;
        this.resetPassword = true;
      } else if (alertType === 'Two Factor Authentication Required') {
        this.resetPassword = false;
        this.twoFactorAuthenticationRequired = true;
      } else if (alertType === 'Authentication Success') {
        this.resetPassword = false;
        this.twoFactorAuthenticationRequired = false;
        const returnUrl = this.route.snapshot.queryParamMap.get('returnUrl');
        // Only internal routes are resumed, after the complete authentication challenge succeeds.
        if (
          returnUrl &&
          /^\/(?!\/)/.test(returnUrl) &&
          !/[\\\u0000-\u0020]/.test(returnUrl) &&
          !/^\/login(?:[/?#;]|$)/i.test(returnUrl)
        ) {
          this.router.navigateByUrl(returnUrl, { replaceUrl: true });
          return;
        }
        const credentials = this.authenticationService.getCredentials();
        const permissions = credentials?.permissions || [];
        const tellerCapable = permissions.includes('READ_BANCRO_TELLER_WORKSTATION');
        const administrator =
          permissions.includes('ALL_FUNCTIONS') ||
          permissions.includes('ALL_FUNCTIONS_READ') ||
          permissions.includes('READ_BANCRO_OPERATIONS') ||
          permissions.includes('READ_USER');
        this.router.navigate([tellerCapable && !administrator ? '/teller-workstation' : '/'], { replaceUrl: true });
      }
    });
  }

  /**
   * Unsubscribes from alerts.
   */
  ngOnDestroy() {
    this.alert$.unsubscribe();
  }
}
