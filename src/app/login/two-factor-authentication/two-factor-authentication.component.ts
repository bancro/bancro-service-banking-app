/** Angular Imports */
import { Component, OnDestroy, OnInit } from '@angular/core';

/** rxjs Imports */
import { finalize } from 'rxjs/operators';

/** Custom Services */
import { AuthenticationService } from '../../core/authentication/authentication.service';

/**
 * Two factor authentication component.
 */
@Component({
  selector: 'mifosx-two-factor-authentication',
  templateUrl: './two-factor-authentication.component.html',
  styleUrls: ['./two-factor-authentication.component.scss']
})
export class TwoFactorAuthenticationComponent implements OnInit, OnDestroy {

  methods: { name: string; target: string }[] = [];
  method: { name: string; target: string };
  code = '';
  sent = false;
  loading = false;
  message = '';
  private active = true;

  constructor(private authenticationService: AuthenticationService) {}

  ngOnInit() {
    this.loading = true;
    this.authenticationService.getDeliveryMethods().subscribe({
      next: (methods: { name: string; target: string }[]) => {
        if (!this.active) return;
        this.methods = methods;
        this.loading = false;
        if (methods.length === 1) {
          this.method = methods[0];
          this.send();
        } else if (!methods.length) {
          this.message = 'No delivery method is available. Contact your administrator to check your registered email or mobile number.';
        }
      },
      error: () => { this.loading = false; this.message = 'Could not load verification methods.'; }
    });
  }

  ngOnDestroy() { this.active = false; }

  send() {
    if (!this.method || this.loading) return;
    this.loading = true;
    this.message = '';
    this.authenticationService.requestOTP(this.method).pipe(finalize(() => this.loading = false)).subscribe({
      next: () => { this.sent = true; this.code = ''; this.message = 'Code sent to ' + this.method.target + '.'; },
      error: (error) => {
        this.message = error.status === 429 ? 'Wait 30 seconds before requesting another code.' : 'Delivery failed. Check the delivery method and try again.';
      }
    });
  }

  verify() {
    if (!this.code.trim() || this.loading) return;
    this.loading = true;
    this.message = '';
    this.authenticationService.validateOTP(this.code.trim()).pipe(finalize(() => this.loading = false)).subscribe({
      error: () => { this.code = ''; this.message = 'Verification failed. Check the code or request a new one.'; }
    });
  }
}
