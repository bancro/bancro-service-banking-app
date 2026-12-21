import { formErrorMessage } from 'app/core/http/request-error-message';
import { Component, OnInit, OnDestroy, TemplateRef, ViewContainerRef, ChangeDetectionStrategy } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { MatDialog, MatDialogRef } from '@angular/material/dialog';
import { PageEvent } from '@angular/material/paginator';
import { Observable, Subject, Subscription } from 'rxjs';
import { takeUntil } from 'rxjs/operators';
import { AuthenticationService } from '../core/authentication/authentication.service';
import { PaymentsService } from './payments.service';

@Component({
  selector: 'mifosx-payments',
  templateUrl: './payments.component.html',
  styleUrls: ['./payments.component.scss'],
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: false,
})
export class PaymentsComponent implements OnInit, OnDestroy {
  form: FormGroup;
  approvalDialog: MatDialogRef<any>;
  approvalPayment: any;
  approvalData: any;
  approvalLoading = false;
  approvalSaving = false;
  approvalError = '';
  approvalNote = '';
  approvalActionId: string = null;
  actionRequests: any[] = [];
  actionTotal = 0;
  actionPageIndex = 0;
  actionPageSize = 10;
  actionStatusFilter = 'OPEN';
  actionsLoading = false;
  actionsError = '';
  private actionsRequest: Subscription;
  requestActionType = 'CANCEL';
  private approvalRequest: Subscription;
  pageIndex = 0;
  actionBusy = new Set<string>();
  private simulationOutcomes = new Map<string, string>();
  pageSize = 10;
  total = 0;
  saving = false;
  loadError = '';
  requestDialog: MatDialogRef<any>;
  cancellationDialog: MatDialogRef<any>;
  cancellationPayment: any;
  cancellationReason = '';
  cancellationError = '';
  private destroyed = new Subject<void>();
  private listRequest: Subscription;
  private enquiryRequest: Subscription;
  payments: any[] = [];
  providers: any[] = [];
  institutions: any[] = [];
  npsParticipants: any[] = [];
  nibssStatus: any;
  npsStatus: any;
  isoPreview: any;
  nameEnquiryResult: any;
  loading = false;
  enquiring = false;
  error = '';
  message = '';
  statusFilter = '';
  railFilter = '';
  displayedColumns = ['reference', 'rail', 'destination', 'amount', 'status', 'settlement', 'actions'];

  constructor(
    private fb: FormBuilder,
    private service: PaymentsService,
    private dialog: MatDialog,
    private viewContainerRef: ViewContainerRef,
    private authenticationService: AuthenticationService,
  ) {
    this.form = this.fb.group({
      sourceAccountId: [''],
      destinationBankCode: [''],
      destinationAccount: ['', Validators.required],
      destinationName: [''],
      nameEnquiryReference: [''],
      amount: [null, [Validators.required, Validators.min(0.01)]],
      currencyCode: ['NGN', Validators.required],
      rail: ['SIMULATOR', Validators.required],
      channel: ['API', Validators.required],
      narration: [''],
      idempotencyKey: [''],
      simulationOutcome: ['SUCCESS'],
    });
  }

  ngOnInit() {
    this.load();
    this.service
      .providers()
      .pipe(takeUntil(this.destroyed))
      .subscribe((x: any) => (this.providers = x || []));
    this.service
      .institutions()
      .pipe(takeUntil(this.destroyed))
      .subscribe((x: any) => {
        this.institutions = x || [];
        if (this.institutions.length && !this.form.get('destinationBankCode').value) {
          this.form.patchValue({ destinationBankCode: this.institutions[0].institutionCode });
        }
      });
    this.service
      .nibssStatus()
      .pipe(takeUntil(this.destroyed))
      .subscribe((x: any) => (this.nibssStatus = x));
    this.service
      .npsStatus()
      .pipe(takeUntil(this.destroyed))
      .subscribe((x: any) => (this.npsStatus = x));
    this.service
      .npsParticipants()
      .pipe(takeUntil(this.destroyed))
      .subscribe((x: any) => (this.npsParticipants = x || []));
    this.form
      .get('destinationBankCode')
      .valueChanges.pipe(takeUntil(this.destroyed))
      .subscribe(() => this.resetNameEnquiry());
    this.form
      .get('destinationAccount')
      .valueChanges.pipe(takeUntil(this.destroyed))
      .subscribe(() => this.resetNameEnquiry());
    this.form
      .get('rail')
      .valueChanges.pipe(takeUntil(this.destroyed))
      .subscribe(() => this.resetNameEnquiry());
  }

  openApproval(payment: any, template: TemplateRef<any>, actionId: string = null): void {
    if (this.approvalDialog) {
      return;
    }
    this.approvalPayment = payment;
    this.approvalActionId = actionId;
    this.approvalNote = '';
    this.approvalData = null;
    this.approvalDialog = this.dialog.open(template, {
      width: '700px',
      maxWidth: 'calc(100vw - 32px)',
      maxHeight: '92vh',
      panelClass: 'bancro-payment-dialog',
      viewContainerRef: this.viewContainerRef,
      ariaLabelledBy: 'payment-approval-title',
      autoFocus: 'dialog',
    });
    this.approvalDialog
      .afterClosed()
      .pipe(takeUntil(this.destroyed))
      .subscribe(() => {
        this.approvalRequest?.unsubscribe();
        this.approvalDialog = null;
      });
    this.loadApproval();
  }

  loadApproval(): void {
    this.approvalRequest?.unsubscribe();
    this.approvalLoading = true;
    this.approvalError = '';
    this.approvalData = null;
    const request = this.approvalActionId
      ? this.service.paymentAction(this.approvalActionId)
      : this.service.approval(this.approvalPayment.id);
    this.approvalRequest = request.pipe(takeUntil(this.destroyed)).subscribe({
      next: (data) => {
        this.approvalData = data;
        this.approvalLoading = false;
      },
      error: (e) => {
        this.approvalLoading = false;
        this.approvalError = this.errorText(e, 'Unable to load payment approval');
      },
    });
  }

  isMaker(): boolean {
    return (
      !!this.approvalData && this.approvalData.requested_by === this.authenticationService.getCredentials()?.userId
    );
  }

  canDecide(): boolean {
    const credentials = this.authenticationService.getCredentials();
    return (
      !!credentials?.userId &&
      this.approvalData?.status === 'PENDING' &&
      !this.isMaker() &&
      (credentials.permissions.includes('ALL_FUNCTIONS') ||
        credentials.permissions.includes('UPDATE_BANCRO_OPERATIONS'))
    );
  }

  closeApproval(): void {
    if (!this.approvalSaving) {
      this.approvalDialog?.close();
    }
  }

  decideApproval(action: 'APPROVE' | 'REJECT'): void {
    if (!this.canDecide() || this.approvalSaving) {
      return;
    }
    const note = this.approvalNote.trim();
    if (note.length > 500 || (action === 'REJECT' && !note)) {
      this.approvalError = 'Enter a rejection reason of at most 500 characters.';
      return;
    }
    this.approvalSaving = true;
    this.approvalError = '';
    this.approvalDialog.disableClose = true;
    const request = this.approvalActionId
      ? this.service.decideAction(this.approvalActionId, action, note)
      : this.service.decide(this.approvalPayment.id, action, note);
    request.pipe(takeUntil(this.destroyed)).subscribe({
      next: (payment) => {
        this.approvalSaving = false;
        this.approvalDialog.disableClose = false;
        this.message = this.approvalActionId
          ? `Payment action ${action === 'APPROVE' ? 'approved; the maker can now execute it' : 'rejected'}.`
          : `Payment ${payment.transactionReference} ${
              action === 'APPROVE' ? 'approved and ready for submission' : 'rejected'
            }.`;
        this.closeApproval();
        this.load();
      },
      error: (e) => {
        this.approvalSaving = false;
        this.approvalDialog.disableClose = false;
        this.approvalError = this.errorText(e, 'The approval decision could not be saved. Your note has been kept.');
      },
    });
  }

  openRequest(template: TemplateRef<any>): void {
    if (this.requestDialog) {
      return;
    }
    this.error = '';
    this.requestDialog = this.dialog.open(template, {
      width: '780px',
      maxWidth: 'calc(100vw - 32px)',
      maxHeight: '92vh',
      panelClass: 'bancro-payment-dialog',
      viewContainerRef: this.viewContainerRef,
      ariaLabelledBy: 'payment-request-title',
      autoFocus: 'dialog',
    });
    this.requestDialog
      .afterClosed()
      .pipe(takeUntil(this.destroyed))
      .subscribe(() => (this.requestDialog = null));
  }

  closeRequest(): void {
    if (!this.saving) {
      this.requestDialog?.close();
    }
  }

  load(resetPage: boolean = false): void {
    this.loadActions();
    if (resetPage) {
      this.pageIndex = 0;
    }
    this.listRequest?.unsubscribe();
    this.loading = true;
    this.loadError = '';
    this.listRequest = this.service
      .listPage(this.statusFilter, this.railFilter, this.pageIndex * this.pageSize, this.pageSize)
      .pipe(takeUntil(this.destroyed))
      .subscribe({
        next: (page: any) => {
          this.payments = page.pageItems || [];
          this.total = page.totalFilteredRecords;
          this.loading = false;
        },
        error: (e) => {
          this.loadError = this.errorText(e, 'Unable to load payments');
          this.payments = [];
          this.loading = false;
        },
      });
  }

  changePage(event: PageEvent): void {
    this.pageIndex = event.pageIndex;
    this.pageSize = event.pageSize;
    this.load();
  }

  ngOnDestroy(): void {
    this.destroyed.next();
    this.destroyed.complete();
    this.cancellationDialog?.close();
    this.listRequest?.unsubscribe();
    this.enquiryRequest?.unsubscribe();
    this.requestDialog?.close();
    this.approvalRequest?.unsubscribe();
    this.approvalDialog?.close();
    this.actionsRequest?.unsubscribe();
  }

  loadActions(resetPage: boolean = false): void {
    if (resetPage) {
      this.actionPageIndex = 0;
    }
    this.actionsRequest?.unsubscribe();
    this.actionsLoading = true;
    this.actionsError = '';
    this.actionsRequest = this.service
      .actionPage(this.actionStatusFilter, this.actionPageIndex * this.actionPageSize, this.actionPageSize)
      .pipe(takeUntil(this.destroyed))
      .subscribe({
        next: (page) => {
          this.actionRequests = page.pageItems;
          this.actionTotal = page.totalFilteredRecords;
          this.actionsLoading = false;
        },
        error: (error) => {
          this.actionRequests = [];
          this.actionsLoading = false;
          this.actionsError = this.errorText(error, 'Unable to load payment action approvals');
        },
      });
  }

  changeActionPage(event: PageEvent): void {
    this.actionPageIndex = event.pageIndex;
    this.actionPageSize = event.pageSize;
    this.loadActions();
  }

  canExecuteAction(action: any): boolean {
    const credentials = this.authenticationService.getCredentials();
    return (
      action.status === 'APPROVED' &&
      action.requested_by === credentials?.userId &&
      ['ALL_FUNCTIONS', 'UPDATE_BANCRO_PAYMENT'].some((permission) => credentials.permissions.includes(permission))
    );
  }

  executeAction(action: any): void {
    if (!this.canExecuteAction(action)) {
      return;
    }
    this.runAction(
      { id: action.id, transactionReference: action.payment.transactionReference },
      () => this.service.executeAction(action.id),
      'Approved action',
      (result) =>
        result.payment_status === 'UNKNOWN'
          ? `Provider request submitted for ${action.payment.transactionReference}. Final confirmation is pending; the payment is not confirmed as reversed or cancelled.`
          : `Approved action completed for ${action.payment.transactionReference}.`,
    );
  }

  nameEnquiry() {
    const bankCode = (this.form.get('destinationBankCode').value || '').trim();
    const accountNumber = (this.form.get('destinationAccount').value || '').trim();
    if (!bankCode || !accountNumber) {
      this.error = 'Enter the destination bank and account first.';
      return;
    }
    this.enquiryRequest?.unsubscribe();
    this.enquiring = true;
    this.error = '';
    this.message = '';
    this.enquiryRequest = this.service
      .nameEnquiry(bankCode, accountNumber)
      .pipe(takeUntil(this.destroyed))
      .subscribe({
        next: (x: any) => {
          this.nameEnquiryResult = x;
          this.form.patchValue({ destinationName: x.accountName, nameEnquiryReference: x.enquiryReference });
          this.enquiring = false;
          this.message = `Beneficiary confirmed: ${x.accountName}`;
        },
        error: (e) => {
          this.enquiring = false;
          this.error = this.errorText(e, 'Name enquiry failed');
        },
      });
  }

  create() {
    if (this.saving) {
      return;
    }
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }
    const raw = { ...this.form.value };
    const key = raw.idempotencyKey;
    delete raw.idempotencyKey;
    delete raw.simulationOutcome;
    if (!raw.sourceAccountId) {
      delete raw.sourceAccountId;
    }
    if (raw.rail === 'NIP' && !this.nameEnquiryResult) {
      this.error = 'Perform name enquiry before creating a NIP instruction.';
      return;
    }
    if (raw.rail === 'NPS' && !raw.destinationBankCode) {
      this.error = 'Select an NPS participant before creating the instruction.';
      return;
    }
    if (raw.rail === 'NPS' && !(raw.destinationName || '').trim()) {
      this.error = 'Enter the NPS beneficiary name.';
      return;
    }
    this.saving = true;
    this.error = '';
    if (this.requestDialog) {
      this.requestDialog.disableClose = true;
    }
    this.service
      .create(raw, key)
      .pipe(takeUntil(this.destroyed))
      .subscribe({
        next: (x: any) => {
          this.saving = false;
          this.simulationOutcomes.set(x.id, this.form.get('simulationOutcome').value);
          this.form.reset({
            sourceAccountId: '',
            destinationBankCode: raw.destinationBankCode,
            destinationAccount: '',
            destinationName: '',
            nameEnquiryReference: '',
            amount: null,
            currencyCode: raw.currencyCode,
            rail: raw.rail,
            channel: raw.channel,
            narration: '',
            idempotencyKey: '',
            simulationOutcome: 'SUCCESS',
          });
          if (this.requestDialog) {
            this.requestDialog.disableClose = false;
            this.requestDialog.close();
          }
          this.message = `Payment ${x.transactionReference} sent for approval. A different authorised user must review it before submission.`;
          this.load(true);
        },
        error: (e) => {
          this.saving = false;
          if (this.requestDialog) {
            this.requestDialog.disableClose = false;
          }
          this.error = this.errorText(e, 'Unable to create payment');
        },
      });
  }

  submit(p: any) {
    const mode = p.rail === 'NPS' ? this.npsStatus?.mode : this.nibssStatus?.mode;
    const outcome = mode === 'SIMULATOR' ? this.simulationOutcomes.get(p.id) || 'SUCCESS' : undefined;
    this.runAction(p, () => this.service.submit(p.id, outcome), 'Submit');
  }

  requery(p: any) {
    this.runAction(p, () => this.service.requery(p.id), 'Requery');
  }
  simulate(p: any, outcome: string) {
    this.runAction(p, () => this.service.simulate(p.id, outcome), 'Simulation');
  }

  private runAction(
    p: any,
    request: () => Observable<any>,
    action: string,
    resultMessage?: (result: any) => string,
  ): void {
    if (this.actionBusy.has(p.id)) {
      return;
    }
    this.actionBusy.add(p.id);
    this.error = '';
    this.message = '';
    request()
      .pipe(takeUntil(this.destroyed))
      .subscribe({
        next: (result) => {
          this.actionBusy.delete(p.id);
          this.message = resultMessage ? resultMessage(result) : `${action} completed for ${p.transactionReference}.`;
          this.load();
        },
        error: (e) => {
          this.actionBusy.delete(p.id);
          this.error = this.errorText(e, `${action} failed`);
        },
      });
  }

  isNip(): boolean {
    return this.form.get('rail').value === 'NIP';
  }
  isNps(): boolean {
    return this.form.get('rail').value === 'NPS';
  }
  destinationInstitutions(): any[] {
    return this.isNps()
      ? this.npsParticipants.map((x) => ({ institutionCode: x.participantCode, institutionName: x.participantName }))
      : this.institutions;
  }
  previewIso(p: any): void {
    this.service
      .previewNpsIso(p.id)
      .pipe(takeUntil(this.destroyed))
      .subscribe({
        next: (x) => (this.isoPreview = x),
        error: (e) => (this.error = this.errorText(e, 'Unable to preview ISO 20022 message')),
      });
  }
  requestCancellation(p: any, template: TemplateRef<any>, actionType: string = 'CANCEL'): void {
    if (this.actionBusy.has(p.id) || this.cancellationDialog) {
      return;
    }
    this.cancellationPayment = p;
    this.requestActionType = actionType;
    this.cancellationReason = '';
    this.cancellationError = '';
    this.cancellationDialog = this.dialog.open(template, {
      width: '600px',
      maxWidth: 'calc(100vw - 32px)',
      maxHeight: '92vh',
      panelClass: 'bancro-payment-dialog',
      ariaLabelledBy: 'cancellation-title',
      viewContainerRef: this.viewContainerRef,
    });
    this.cancellationDialog
      .afterClosed()
      .pipe(takeUntil(this.destroyed))
      .subscribe(() => (this.cancellationDialog = null));
  }

  closeCancellation(): void {
    if (!this.actionBusy.has(this.cancellationPayment?.id)) {
      this.cancellationDialog?.close();
    }
  }

  saveCancellation(): void {
    const p = this.cancellationPayment;
    const reason = this.cancellationReason.trim();
    if (!p || !reason || reason.length > 2000 || this.actionBusy.has(p.id)) {
      return;
    }
    this.actionBusy.add(p.id);
    this.cancellationError = '';
    this.cancellationDialog.disableClose = true;
    const request =
      this.requestActionType === 'CANCEL'
        ? this.service.requestCancellation(p.id, reason)
        : this.service.requestAction(p.id, this.requestActionType, reason);
    request.pipe(takeUntil(this.destroyed)).subscribe({
      next: () => {
        this.actionBusy.delete(p.id);
        this.cancellationDialog.disableClose = false;
        this.closeCancellation();
        this.message = `Payment action for ${p.transactionReference} sent for independent approval. No reversal or cancellation has executed.`;
        this.load();
      },
      error: (e) => {
        this.actionBusy.delete(p.id);
        this.cancellationDialog.disableClose = false;
        this.cancellationError = this.errorText(e, 'Unable to request cancellation');
      },
    });
  }

  private resetNameEnquiry(): void {
    this.enquiryRequest?.unsubscribe();
    this.enquiring = false;
    this.nameEnquiryResult = null;
    this.form.patchValue({ nameEnquiryReference: '' }, { emitEvent: false });
  }

  private errorText(e: any, fallback: string): string {
    return formErrorMessage(e, 'Payments / ' + fallback);
  }
}
