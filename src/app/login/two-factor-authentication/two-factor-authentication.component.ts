import {
  Component,
  ElementRef,
  EventEmitter,
  OnDestroy,
  OnInit,
  Output,
  ViewChild,
  ChangeDetectionStrategy,
} from '@angular/core';
import { Subject } from 'rxjs';
import { finalize, takeUntil, timeout } from 'rxjs/operators';
import { AuthenticationService } from '../../core/authentication/authentication.service';
import { qrcodegen } from './qrcodegen';

interface MfaStatus {
  mfaConfigured: boolean;
  mfaEnabled: boolean;
  mfaSetupRequired: boolean;
  mfaRequired: boolean;
}

@Component({
  selector: 'mifosx-two-factor-authentication',
  templateUrl: './two-factor-authentication.component.html',
  styleUrls: ['./two-factor-authentication.component.scss'],
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: false,
})
export class TwoFactorAuthenticationComponent implements OnInit, OnDestroy {
  @Output() cancel: EventEmitter<void> = new EventEmitter<void>();
  @ViewChild('codeInput') codeInput?: ElementRef<HTMLInputElement>;
  status?: MfaStatus;
  setup?: { secret: string; otpauthUri: string; expiresAtEpochMillis: number };
  qrImage = '';
  username = '';
  code = '';
  loading = false;
  message = '';
  messageIsError = false;
  recoveryMode = false;
  showSecret = false;
  recoveryCodes: string[] = [];
  savedCodes = false;
  remaining = 0;
  retrySeconds = 0;
  private retryUntil = 0;
  private destroy$: Subject<void> = new Subject<void>();
  private timer: ReturnType<typeof setInterval>;

  constructor(private authenticationService: AuthenticationService) {}

  ngOnInit() {
    this.username = this.authenticationService.getPendingUsername();
    this.loadStatus();
    this.timer = setInterval(() => {
      this.retrySeconds = Math.max(0, Math.ceil((this.retryUntil - Date.now()) / 1000));
      this.remaining = this.setup ? Math.max(0, Math.ceil((this.setup.expiresAtEpochMillis - Date.now()) / 1000)) : 0;
    }, 1000);
  }

  ngOnDestroy() {
    this.destroy$.next();
    this.destroy$.complete();
    clearInterval(this.timer);
    this.setup = undefined;
    this.qrImage = '';
    this.recoveryCodes = [];
    this.code = '';
  }

  loadStatus() {
    this.loading = true;
    this.message = '';
    this.authenticationService
      .getMfaStatus()
      .pipe(
        timeout(15000),
        takeUntil(this.destroy$),
        finalize(() => (this.loading = false)),
      )
      .subscribe({
        next: (status: MfaStatus) => {
          this.status = status;
          if (status.mfaConfigured) {
            this.focusCode();
          }
        },
        error: (error: any) => this.showError(error, 'We could not check your authenticator. Try again.'),
      });
  }

  startSetup() {
    if (this.loading || this.retrySeconds) {
      return;
    }
    this.loading = true;
    this.message = '';
    this.code = '';
    this.authenticationService
      .beginAuthenticatorSetup()
      .pipe(
        timeout(20000),
        takeUntil(this.destroy$),
        finalize(() => (this.loading = false)),
      )
      .subscribe({
        next: (setup: any) => {
          this.setup = setup;
          this.remaining = Math.max(0, Math.ceil((setup.expiresAtEpochMillis - Date.now()) / 1000));
          try {
            this.qrImage = this.createQr(setup.otpauthUri);
          } catch (_) {
            this.qrImage = '';
            this.showSecret = true;
          }
          this.focusCode();
        },
        error: (error: any) => {
          if (error.status === 409) {
            this.loadStatus();
          } else {
            this.showError(error, 'We could not prepare your QR code. Try again.');
          }
        },
      });
  }

  verify() {
    if (this.loading || this.retrySeconds || !this.codeValid) {
      return;
    }
    this.loading = true;
    this.message = '';
    const token = this.code.replace(/[\s-]/g, '');
    this.authenticationService
      .validateOTP(token)
      .pipe(
        timeout(20000),
        takeUntil(this.destroy$),
        finalize(() => (this.loading = false)),
      )
      .subscribe({
        next: (response: any) => {
          this.code = '';
          if (response?.recoveryCodes?.length) {
            this.recoveryCodes = response.recoveryCodes;
            this.setup = undefined;
            this.qrImage = '';
            this.showSecret = false;
          }
        },
        error: (error: any) => {
          this.code = '';
          this.showError(
            error,
            'That code did not work. Try the next code in your app and check your phone uses automatic time.',
          );
          if (error.status === 410) {
            this.remaining = 0;
          }
          this.focusCode();
        },
      });
  }

  get codeValid(): boolean {
    const value = this.code.replace(/[\s-]/g, '');
    return this.recoveryMode ? /^[a-fA-F0-9]{24}$/.test(value) : /^[0-9]{6}$/.test(value);
  }

  get setupExpired(): boolean {
    return !!this.setup && this.remaining === 0;
  }
  get timeRemaining(): string {
    return Math.floor(this.remaining / 60) + ':' + String(this.remaining % 60).padStart(2, '0');
  }

  toggleRecovery() {
    this.recoveryMode = !this.recoveryMode;
    this.code = '';
    this.message = '';
    this.focusCode();
  }

  complete() {
    if (!this.savedCodes) {
      return;
    }
    if (!this.authenticationService.completeMfaSetup()) {
      this.messageIsError = true;
      this.message = 'Your sign-in session has expired. Use another account to sign in again with your authenticator.';
    }
  }

  async copy(value: string) {
    try {
      await navigator.clipboard.writeText(value);
      this.messageIsError = false;
      this.message = 'Copied. Store it somewhere private.';
    } catch (_) {
      this.messageIsError = false;
      this.message = 'Copy is unavailable here. Select the text and copy it manually.';
      this.showSecret = true;
    }
  }

  downloadRecoveryCodes() {
    const blob = new Blob(
      [
        'Bancro recovery codes\nAccount: ' +
          this.username +
          '\n\n' +
          this.recoveryCodes.join('\n') +
          '\n\nEach code works once. Keep these codes private.\n',
      ],
      { type: 'text/plain;charset=utf-8' },
    );
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'bancro-recovery-codes.txt';
    link.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }

  private showError(error: any, fallback: string) {
    this.messageIsError = true;
    if (error.status === 429) {
      const seconds = Number(error.error?.retryAfterSeconds || error.headers?.get('Retry-After')) || 300;
      this.retryUntil = Date.now() + Math.min(Math.max(seconds, 1), 600) * 1000;
      this.retrySeconds = Math.ceil((this.retryUntil - Date.now()) / 1000);
      this.message = 'Too many attempts. Take a moment, then try a fresh code.';
    } else if (error.status === 401) {
      this.message = 'Your sign-in session has ended. Use another account to sign in again.';
    } else if (error.status === 404) {
      this.message = 'The server is being updated for authenticator sign-in. Please try again shortly.';
    } else if (error.status === 503) {
      this.message =
        'Authenticator setup is temporarily unavailable. Ask your administrator to check the service configuration.';
    } else {
      this.message = error.error?.message || fallback;
    }
  }

  private focusCode() {
    setTimeout(() => this.codeInput?.nativeElement.focus(), 0);
  }

  private createQr(uri: string): string {
    const qr = qrcodegen.QrCode.encodeText(uri, qrcodegen.QrCode.Ecc.MEDIUM);
    const canvas = document.createElement('canvas');
    const scale = 5;
    const border = 4;
    canvas.width = canvas.height = (qr.size + border * 2) * scale;
    const context = canvas.getContext('2d');
    if (!context) {
      throw new Error('Canvas unavailable');
    }
    context.fillStyle = '#ffffff';
    context.fillRect(0, 0, canvas.width, canvas.height);
    context.fillStyle = '#112d23';
    for (let y = 0; y < qr.size; y++) {
      for (let x = 0; x < qr.size; x++) {
        if (qr.getModule(x, y)) {
          context.fillRect((x + border) * scale, (y + border) * scale, scale, scale);
        }
      }
    }
    return canvas.toDataURL('image/png');
  }
}
