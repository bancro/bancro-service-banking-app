import { formErrorMessage } from 'app/core/http/request-error-message';
import { Component, OnDestroy, OnInit, ChangeDetectionStrategy } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { Observable, Subject } from 'rxjs';
import { finalize, takeUntil, timeout } from 'rxjs/operators';
import { AuthenticationService } from '../../core/authentication/authentication.service';
import { JointSignatorySession } from './joint-signatory-session.service';

@Component({
  selector: 'mifosx-joint-signatory',
  templateUrl: './joint-signatory.component.html',
  styleUrls: ['./joint-signatory.component.scss'],
  providers: [JointSignatorySession, { provide: AuthenticationService, useExisting: JointSignatorySession }],
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: false,
})
export class JointSignatoryComponent implements OnInit, OnDestroy {
  stage: 'login' | 'mfa' | 'review' = 'login';
  username = '';
  password = '';
  busy = false;
  error = '';
  message = '';
  request: any;
  confirmed = false;
  reason = '';
  private id = this.route.snapshot.paramMap.get('requestId');
  private destroyed$ = new Subject<void>();
  constructor(
    public session: JointSignatorySession,
    private route: ActivatedRoute,
  ) {}
  ngOnInit() {
    this.session.verified$.pipe(takeUntil(this.destroyed$)).subscribe(() => {
      this.stage = 'review';
      this.refresh();
    });
  }
  ngOnDestroy() {
    this.destroyed$.next();
    this.destroyed$.complete();
    this.session.clear();
    this.password = '';
  }
  get own(): any {
    return this.request?.signatories.find((s: any) => s.userId === this.request.currentSignatoryUserId);
  }
  get pending(): boolean {
    return ['PENDING_EVIDENCE', 'PENDING_APPROVAL', 'APPROVED'].includes(this.request?.status);
  }
  get ready(): boolean {
    if (!this.pending || !this.own?.evidenceName) {
      return false;
    }
    return Number(this.request.consent_version) >= 2
      ? true
      : this.request.signatories.length === 2 && this.request.signatories.every((s: any) => !!s.evidenceName);
  }
  label(value: string): string {
    return (value || '').replace(/_/g, ' ').toLowerCase();
  }
  private path(): string {
    return '/self/bancro/joint-withdrawals/' + encodeURIComponent(this.id);
  }
  private run(work: Observable<any>, done: (value: any) => void) {
    if (this.busy) {
      return;
    }
    this.busy = true;
    this.error = '';
    this.message = '';
    work
      .pipe(
        timeout(30000),
        takeUntil(this.destroyed$),
        finalize(() => (this.busy = false)),
      )
      .subscribe({
        next: done,
        error: (error) => {
          this.password = '';
          this.error =
            error.status === 401
              ? 'Check your signatory username and password, then try again.'
              : error.status === 404
              ? 'This request is unavailable for this login, or the server update has not completed.'
              : formErrorMessage(error, 'Joint signatory / Request');
        },
      });
  }
  signIn() {
    if (!this.username.trim() || !this.password || this.username.includes(':')) {
      return;
    }
    this.run(this.session.start(this.username.trim(), this.password), () => {
      this.password = '';
      this.stage = 'mfa';
    });
  }
  signOut() {
    this.session.clear();
    this.password = '';
    this.stage = 'login';
    this.request = undefined;
    this.confirmed = false;
    this.error = '';
    this.message = '';
  }
  refresh() {
    this.run(this.session.get(this.path()), (result) => {
      this.request = result;
      this.confirmed = false;
    });
  }
  upload(input: HTMLInputElement) {
    const file = input.files?.[0];
    if (!file || !this.pending || this.own?.evidenceName) {
      return;
    }
    if (file.size > 5 * 1024 * 1024 || file.size === 0) {
      this.error = 'Choose a PDF, PNG, or JPEG file no larger than 5 MB.';
      input.value = '';
      return;
    }
    const form = new FormData();
    form.append('file', file);
    this.run(this.session.post(this.path() + '/evidence', form), (result) => {
      this.request = result;
      input.value = '';
      this.message = 'Your evidence is securely attached to this withdrawal.';
    });
  }
  decide(approve: boolean) {
    if (!this.pending || (approve && (!this.ready || !this.confirmed)) || (!approve && !this.reason.trim())) {
      return;
    }
    this.run(
      this.session.post(this.path() + '/decision', { decision: approve ? 'APPROVED' : 'REJECTED', note: this.reason }),
      (result) => {
        this.request = result;
        this.confirmed = false;
        this.message = approve
          ? 'Your approval has been recorded. Funds move only when the approved mandate has enough holder consents and the bank releases the withdrawal.'
          : 'Your rejection has stopped this withdrawal.';
      },
    );
  }
  download(signatory: any) {
    this.run(this.session.download(this.path() + '/evidence/' + signatory.clientId), (blob) => {
      const url = URL.createObjectURL(blob),
        link = document.createElement('a');
      link.href = url;
      link.download = signatory.evidenceName || 'withdrawal-evidence';
      link.click();
      setTimeout(() => URL.revokeObjectURL(url), 1000);
    });
  }
}
