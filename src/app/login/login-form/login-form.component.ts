/** Angular Imports */
import { Component, Input, OnInit, ChangeDetectionStrategy } from '@angular/core';
import { UntypedFormGroup, UntypedFormBuilder, Validators } from '@angular/forms';

/** rxjs Imports */
import { finalize } from 'rxjs/operators';

/** Custom Services */
import { AuthenticationService } from '../../core/authentication/authentication.service';

/**
 * Login form component.
 */
@Component({
  selector: 'mifosx-login-form',
  templateUrl: './login-form.component.html',
  styleUrls: ['./login-form.component.scss'],
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: false,
})
export class LoginFormComponent implements OnInit {
  @Input() awaitingToken = false;
  /** Login form group. */
  loginForm: UntypedFormGroup;
  /** Password input field type. */
  passwordInputType: string;
  /** True if loading. */
  loading = false;
  passwordHelp = false;

  /**
   * @param {FormBuilder} formBuilder Form Builder.
   * @param {AuthenticationService} authenticationService Authentication Service.
   */
  constructor(
    private formBuilder: UntypedFormBuilder,
    private authenticationService: AuthenticationService,
  ) {}

  /**
   * Creates login form.
   *
   * Initializes password input field type.
   */
  ngOnInit() {
    this.createLoginForm();
    this.passwordInputType = 'password';
  }

  /**
   * Authenticates the user if the credentials are valid.
   */
  login() {
    if (this.loading || this.loginForm.disabled || this.loginForm.invalid) {
      this.loginForm.markAllAsTouched();
      return;
    }
    this.loading = true;
    const credentials = this.loginForm.getRawValue();
    this.loginForm.disable();
    this.authenticationService
      .login(credentials)
      .pipe(
        finalize(() => {
          if (!this.authenticationService.hasPendingChallenge()) {
            this.loginForm.get('password').reset();
            this.loginForm.enable();
          }
          this.loading = false;
        }),
      )
      .subscribe({
        error: () => {
          /* The HTTP interceptor reports login failures. */
        },
      });
  }

  /**
   * TODO: Decision to be taken on providing this feature.
   */
  restartLogin() {
    this.authenticationService.cancelChallenge();
    this.loginForm.enable();
    this.loginForm.get('password').reset();
  }

  forgotPassword() {
    this.passwordHelp = true;
  }

  /**
   * Creates login form.
   */
  private createLoginForm() {
    this.loginForm = this.formBuilder.group({
      username: ['', Validators.required],
      password: ['', Validators.required],
      remember: false,
    });
  }
}
