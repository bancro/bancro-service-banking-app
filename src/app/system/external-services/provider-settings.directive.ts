import { Directive, OnInit, OnDestroy, TemplateRef } from '@angular/core';
import { Router, ActivatedRoute } from '@angular/router';
import { MatDialog, MatDialogRef } from '@angular/material/dialog';
import { Subject, Subscription } from 'rxjs';
import { finalize, takeUntil, timeout } from 'rxjs/operators';
import { AuthenticationService } from 'app/core/authentication/authentication.service';
import { SystemService } from '../system.service';

interface ProviderField {
  name: string;
  label: string;
  type: string;
  value: string;
  original: string;
  stored: boolean;
}
@Directive()
export abstract class ProviderSettingsDirective implements OnInit, OnDestroy {
  kind: 'SMS' | 'S3' | 'NOTIFICATION' = 'SMS';
  edit = false;
  fields: ProviderField[] = [];
  loading = false;
  pending = false;
  confirming = false;
  loaded = false;
  uncertain = false;
  notice = '';
  error = '';
  private destroyed = new Subject<void>();
  private request: Subscription;
  private dialogRef: MatDialogRef<any>;
  constructor(
    protected service: SystemService,
    protected router: Router,
    protected route: ActivatedRoute,
    protected auth: AuthenticationService,
    protected dialog: MatDialog,
  ) {}
  get title(): string {
    return this.kind === 'SMS' ? 'SMS gateway' : this.kind === 'S3' ? 'File storage' : 'Push notifications';
  }
  get description(): string {
    return this.kind === 'SMS'
      ? 'Configure the connection used for outgoing text messages.'
      : this.kind === 'S3'
      ? 'Configure the Amazon S3 bucket used for stored files.'
      : 'Review the notification provider connection.';
  }
  get schema(): string[][] {
    return this.kind === 'SMS'
      ? [
          ['host_name', 'Gateway host', 'host'],
          ['port_number', 'Port', 'port'],
          ['end_point', 'Endpoint path', 'path'],
          ['tenant_app_key', 'Application key', 'secret'],
        ]
      : this.kind === 'S3'
      ? [
          ['s3_bucket_name', 'Bucket name', 'bucket'],
          ['s3_access_key', 'Access key', 'secret'],
          ['s3_secret_key', 'Secret key', 'secret'],
        ]
      : [
          ['server_key', 'Server key', 'secret'],
          ['gcm_end_point', 'GCM endpoint', 'url'],
          ['fcm_end_point', 'FCM endpoint', 'url'],
        ];
  }
  get canUpdate(): boolean {
    const p = this.auth.getCredentials()?.permissions || [];
    return p.includes('ALL_FUNCTIONS') || p.includes('UPDATE_EXTERNALSERVICES');
  }
  get locked(): boolean {
    return this.loading || this.pending || this.confirming || this.uncertain || !!this.notice;
  }
  get changes(): ProviderField[] {
    return this.fields.filter((f) => (f.type === 'secret' ? !!f.value : f.value !== f.original));
  }
  ngOnInit(): void {
    this.load();
  }
  load(): void {
    if (
      this.loading ||
      this.pending ||
      this.confirming ||
      (this.edit && this.changes.length > 0 && !this.uncertain && !this.notice)
    ) {
      return;
    }
    this.loading = true;
    this.error = '';
    this.loaded = false;
    this.request = this.service
      .getExternalConfiguration(this.kind)
      .pipe(
        timeout(30000),
        takeUntil(this.destroyed),
        finalize(() => (this.loading = false)),
      )
      .subscribe({
        next: (rows) => {
          try {
            if (!Array.isArray(rows)) {
              throw new Error('Invalid configuration');
            }
            const values: { [name: string]: any } = {};
            rows.forEach((row) => {
              if (row && typeof row.name === 'string') {
                if (Object.prototype.hasOwnProperty.call(values, row.name)) {
                  throw new Error('Duplicate setting');
                }
                values[row.name] = row.value;
              }
            });
            this.fields = this.schema.map(([name, label, type]) => {
              if (!Object.prototype.hasOwnProperty.call(values, name)) {
                throw new Error('Missing setting');
              }
              const value = values[name] == null ? '' : String(values[name]);
              return {
                name,
                label,
                type,
                value: type === 'secret' ? '' : value,
                original: type === 'secret' ? '' : value,
                stored: type === 'secret' && !!value,
              };
            });
            this.loaded = true;
            this.uncertain = false;
            this.notice = '';
          } catch {
            this.error = 'Service settings are incomplete or unreadable. Reload before editing.';
            this.fields = [];
          }
        },
        error: () => {
          this.error = 'Service settings could not be loaded. Check your access and try again.';
        },
      });
  }
  fieldError(f: ProviderField): string {
    const value = f.value.trim();
    if (f.type === 'secret') {
      return f.value === 'XXXX'
        ? 'Enter a new key, not a masked placeholder.'
        : !f.stored && !f.value
        ? 'Enter the provider key.'
        : '';
    }
    if (!value) {
      return 'This field is required.';
    }
    if (value.length > 1000) {
      return 'Use no more than 1,000 characters.';
    }
    if (f.type === 'port' && (!/^\d+$/.test(value) || Number(value) < 1 || Number(value) > 65535)) {
      return 'Enter a port from 1 to 65535.';
    }
    if (f.type === 'host' && !/^(localhost|[a-zA-Z0-9][a-zA-Z0-9.-]*)$/.test(value)) {
      return 'Enter a host name without a protocol or path.';
    }
    if (f.type === 'path' && (value.startsWith('//') || /[\s:#?]/.test(value))) {
      return 'Enter an endpoint path without a host, query or spaces.';
    }
    if (
      f.type === 'bucket' &&
      (!/^[a-z0-9][a-z0-9.-]{1,61}[a-z0-9]$/.test(value) || value.includes('..') || /^\d+\.\d+\.\d+\.\d+$/.test(value))
    ) {
      return 'Enter a valid lowercase S3 bucket name (3–63 characters).';
    }
    if (f.type === 'url') {
      try {
        const url = new URL(value);
        if (!['https:', 'http:'].includes(url.protocol) || url.username || url.password) {
          return 'Enter an HTTP(S) endpoint without embedded credentials.';
        }
      } catch {
        return 'Enter a valid HTTP(S) endpoint.';
      }
    }
    return '';
  }
  get valid(): boolean {
    return this.loaded && this.fields.length > 0 && this.fields.every((f) => !this.fieldError(f));
  }
  payload(): any {
    const body: any = {};
    this.changes.forEach((f) => (body[f.name] = f.type === 'secret' ? f.value : f.value.trim()));
    return body;
  }
  signature(): string {
    return JSON.stringify(this.fields.map((f) => [f.name, f.value]));
  }
  showValue(f: ProviderField): string {
    return f.type === 'secret' ? (f.stored ? 'Configured · hidden' : 'Not configured') : f.original || 'Not configured';
  }
  cancel(): void {
    if (!this.pending && !this.confirming) {
      this.router.navigate(['../'], { relativeTo: this.route });
    }
  }
  review(template: TemplateRef<any>): void {
    if (!this.edit || !this.canUpdate || this.locked || !this.valid || !this.changes.length) {
      return;
    }
    this.confirming = true;
    const signature = this.signature();
    this.error = '';
    this.dialogRef = this.dialog.open(template, {
      width: '620px',
      maxWidth: 'calc(100vw - 32px)',
      maxHeight: '90vh',
      ariaLabel: 'Review service settings',
    });
    this.dialogRef
      .afterClosed()
      .pipe(takeUntil(this.destroyed))
      .subscribe((accepted) => {
        this.confirming = false;
        if (!accepted || !this.canUpdate || this.locked || !this.valid || signature !== this.signature()) {
          return;
        }
        this.pending = true;
        this.request = this.service
          .updateExternalConfiguration(this.kind, this.payload())
          .pipe(
            timeout(30000),
            takeUntil(this.destroyed),
            finalize(() => (this.pending = false)),
          )
          .subscribe({
            next: (result) => {
              this.fields.filter((f) => f.type === 'secret').forEach((f) => (f.value = ''));
              this.notice =
                result?.commandId && !result?.resourceId
                  ? 'Request submitted for approval. Reload after the decision.'
                  : 'Request accepted. Reload to verify the saved settings.';
            },
            error: (e) => {
              this.uncertain = ![400, 401, 403, 404, 409, 422].includes(e?.status);
              this.error = this.uncertain
                ? 'The result is unconfirmed. Reload the saved settings before retrying.'
                : 'The update was rejected. Your draft is retained.';
            },
          });
      });
  }
  closeReview(accepted: boolean): void {
    this.dialogRef?.close(accepted);
  }
  ngOnDestroy(): void {
    this.destroyed.next();
    this.destroyed.complete();
    this.request?.unsubscribe();
    this.dialogRef?.close(false);
    this.fields.filter((f) => f.type === 'secret').forEach((f) => (f.value = ''));
  }
}
