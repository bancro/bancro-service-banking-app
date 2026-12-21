/** Angular Imports */
import { Component, OnInit, AfterViewInit, OnDestroy, ChangeDetectionStrategy } from '@angular/core';
import { Subscription } from 'rxjs';
import { ActivatedRoute, Router } from '@angular/router';
import { AbstractControl, UntypedFormBuilder, UntypedFormGroup, Validators } from '@angular/forms';

/** Custom Services */
import { AccountTransfersService } from '../account-transfers.service';
import { SettingsService } from 'app/settings/settings.service';
import { ClientsService } from 'app/clients/clients.service';
import { Dates } from 'app/core/utils/dates';

/** Translation Imports */
import { extract } from '../../core/i18n/i18n.service';

/**
 * Create account transfers
 */
@Component({
  selector: 'mifosx-make-account-transfers',
  templateUrl: './make-account-transfers.component.html',
  styleUrls: ['./make-account-transfers.component.scss'],
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: false,
})
export class MakeAccountTransfersComponent implements OnInit, AfterViewInit, OnDestroy {
  loadingAccounts = false;
  submitting = false;
  notice = '';
  error = '';
  private subscriptions = new Subscription();
  private templateRequest: Subscription;
  private clientRequest: Subscription;

  /** Standing Instructions Data */
  accountTransferTemplateData: any;
  /** Minimum date allowed. */
  minDate = new Date(2000, 0, 1);
  /** Maximum date allowed. */
  maxDate = new Date(2100, 0, 1);
  /** Edit Standing Instructions form. */
  makeAccountTransferForm: UntypedFormGroup;
  /** To Office Type Data */
  toOfficeTypeData: any;
  /** To Client Type Data */
  toClientTypeData: any;
  /** To Account Type Data */
  toAccountTypeData: any;
  /** To Account Data */
  toAccountData: any;
  /** Account Type Id */
  accountTypeId: any;
  /** Account Type */
  accountType: any;
  /** Savings Id or Loans Id */
  id: any;
  /** Clients Data */
  clientsData: any;

  /**
   * Retrieves the standing instructions template from `resolve`.
   * @param {ActivatedRoute} route Activated Route.
   * @param {FormBuilder} formBuilder Form Builder
   * @param {Router} router Router
   * @param {AccountTransfersService} accountTransfersService Account Transfers Service
   * @param {Dates} dateUtils Date Utils
   * @param {SettingsService} settingsService Settings Service
   * @param {ClientsService} clientsService Clients Service
   */
  constructor(
    private formBuilder: UntypedFormBuilder,
    private route: ActivatedRoute,
    private router: Router,
    private accountTransfersService: AccountTransfersService,
    private dateUtils: Dates,
    private settingsService: SettingsService,
    private clientsService: ClientsService,
  ) {
    this.subscriptions.add(
      this.route.data.subscribe((data: { accountTransferTemplate: any }) => {
        this.accountTransferTemplateData = data.accountTransferTemplate;
        this.setParams();
        this.setOptions();
      }),
    );
  }
  /** Sets the value from the URL */
  setParams() {
    this.accountType = this.route.snapshot.queryParams['accountType'];
    switch (this.accountType) {
      case 'fromloans':
        this.accountTypeId = '1';
        this.id = this.route.snapshot.queryParams['loanId'];
        break;
      case 'fromsavings':
        this.accountTypeId = '2';
        this.id = this.route.snapshot.queryParams['savingsId'];
        break;
      default:
        this.accountTypeId = '0';
    }
  }

  /**
   * Creates and sets the create standing instructions form.
   */
  ngOnInit() {
    this.maxDate = this.settingsService.businessDate;
    this.createMakeAccountTransferForm();
  }

  /**
   * Creates the standing instruction form.
   */
  createMakeAccountTransferForm() {
    this.makeAccountTransferForm = this.formBuilder.group({
      toOfficeId: ['', Validators.required],
      toClientId: [
        '',
        [Validators.required, (control: AbstractControl) => (control.value?.id ? null : { clientSelection: true })],
      ],
      toAccountType: ['', Validators.required],
      toAccountId: ['', Validators.required],
      transferAmount: [
        this.accountTransferTemplateData.transferAmount,
        [Validators.required, Validators.min(0.000001)],
      ],
      transferDate: [this.settingsService.businessDate, Validators.required],
      transferDescription: ['', Validators.required],
    });
  }

  /** Sets options value */
  setOptions() {
    this.toOfficeTypeData = this.accountTransferTemplateData.toOfficeOptions;
    this.toAccountTypeData = this.accountTransferTemplateData.toAccountTypeOptions;
    this.toAccountData = this.accountTransferTemplateData.toAccountOptions || [];
  }

  /** Executes on change of various select options */
  changeEvent(changed: string = 'account') {
    if (this.submitting || this.notice) {
      return;
    }
    this.templateRequest?.unsubscribe();
    if (changed === 'office') {
      this.clientRequest?.unsubscribe();
      this.clientsData = [];
      this.makeAccountTransferForm.patchValue({ toClientId: null }, { emitEvent: false });
    }
    if (changed !== 'account') {
      this.makeAccountTransferForm.patchValue({ toAccountId: null }, { emitEvent: false });
      this.toAccountData = [];
    }
    this.loadingAccounts = false;
    if (!this.makeAccountTransferForm.value.toOfficeId || !this.makeAccountTransferForm.value.toClientId?.id) {
      return;
    }
    const formValue = this.refineObject(this.makeAccountTransferForm.value);
    this.loadingAccounts = true;
    this.error = '';
    this.templateRequest = this.accountTransfersService
      .newAccountTranferResource(this.id, this.accountTypeId, formValue)
      .subscribe({
        next: (response: any) => {
          this.accountTransferTemplateData = response;
          this.toClientTypeData = response.toClientOptions;
          this.setOptions();
          const selected = this.makeAccountTransferForm.value.toAccountId;
          if (selected && !this.toAccountData.some((account: any) => account.id === selected)) {
            this.makeAccountTransferForm.patchValue({ toAccountId: null }, { emitEvent: false });
          }
          this.loadingAccounts = false;
        },
        error: () => {
          this.loadingAccounts = false;
          this.toAccountData = [];
          this.error =
            'Account transfer — destination account: unable to load eligible accounts. Reselect the customer or account type to retry. Your amount and description are retained.';
        },
      });
  }

  /** Refine Object
   * Removes the object param with null or '' values
   */
  refineObject(dataObj: { [x: string]: any; transferAmount: any; transferDate: any; transferDescription: any }) {
    dataObj = { ...dataObj };
    delete dataObj.transferAmount;
    delete dataObj.transferDate;
    delete dataObj.transferDescription;
    if (dataObj.toClientId) {
      dataObj.toClientId = dataObj.toClientId.id;
    }
    const propNames = Object.getOwnPropertyNames(dataObj);
    for (let i = 0; i < propNames.length; i++) {
      const propName = propNames[i];
      if (dataObj[propName] === null || dataObj[propName] === undefined || dataObj[propName] === '') {
        delete dataObj[propName];
      }
    }
    return dataObj;
  }

  /**
   * Subscribes to Clients search filter:
   */
  ngAfterViewInit() {
    this.subscriptions.add(
      this.makeAccountTransferForm.controls.toClientId.valueChanges.subscribe((value: any) => {
        this.clientRequest?.unsubscribe();
        this.clientsData = [];
        this.changeEvent('client');
        if (typeof value === 'string' && value.trim().length >= 2) {
          this.clientRequest = this.clientsService
            .getFilteredClients('displayName', 'ASC', true, value.trim())
            .subscribe({
              next: (data: any) => {
                const office = Number(this.makeAccountTransferForm.value.toOfficeId);
                this.clientsData = (data.pageItems || []).filter(
                  (client: any) => !office || Number(client.officeId) === office,
                );
              },
              error: () => {
                this.error =
                  'Account transfer — customer: search could not be completed. Try again; your other entries are retained.';
              },
            });
        }
      }),
    );
  }

  /**
   * Displays Client name in form control input.
   * @param {any} client Client data.
   * @returns {string} Client name if valid otherwise undefined.
   */
  displayClient(client: any): string | undefined {
    return client ? client.displayName : undefined;
  }

  /**
   * Submits the standing instructions form
   */
  submit() {
    if (this.submitting || this.notice || this.loadingAccounts) {
      return;
    }
    this.makeAccountTransferForm.markAllAsTouched();
    if (
      this.makeAccountTransferForm.invalid ||
      !this.toAccountData.some((account: any) => account.id === this.makeAccountTransferForm.value.toAccountId)
    ) {
      this.error =
        'Account transfer — review the required fields and select an eligible destination account from the list.';
      return;
    }
    this.submitting = true;
    this.error = '';
    const dateFormat = this.settingsService.dateFormat;
    const locale = this.settingsService.language.code;
    const makeAccountTransferData = {
      ...this.makeAccountTransferForm.value,
      transferDate: this.dateUtils.formatDate(this.makeAccountTransferForm.value.transferDate, dateFormat),
      dateFormat,
      locale,
      toClientId: this.makeAccountTransferForm.controls.toClientId.value.id,
      fromAccountId: this.id,
      fromAccountType: this.accountTypeId,
      fromClientId: this.accountTransferTemplateData.fromClient.id,
      fromOfficeId: this.accountTransferTemplateData.fromClient.officeId,
    };
    this.subscriptions.add(
      this.accountTransfersService.createAccountTransfer(makeAccountTransferData).subscribe({
        next: (response: any) => {
          this.submitting = false;
          if (response?.rollbackTransaction === true || (response?.commandId && !response?.resourceId)) {
            this.notice =
              'Transfer submitted for approval. The account movement is not yet confirmed. Do not submit it again.';
          } else if (response?.resourceId) {
            this.notice = 'Transfer recorded. Opening the account transactions.';
            this.router.navigate(['../../transactions'], { relativeTo: this.route });
          } else {
            this.notice =
              'The transfer result could not be confirmed. Check the account transactions and approval queue before starting another transfer.';
          }
        },
        error: (failure: any) => {
          this.submitting = false;
          if (!failure?.status || failure.status >= 500) {
            this.notice =
              'The transfer result could not be confirmed. Check the account transactions and approval queue before starting another transfer.';
          } else {
            this.error =
              'Account transfer — amount or account: the transfer was rejected. Check the available balance, currency, account access and transaction date. Your entries have been retained.';
          }
        },
      }),
    );
  }

  ngOnDestroy(): void {
    this.subscriptions.unsubscribe();
    this.templateRequest?.unsubscribe();
    this.clientRequest?.unsubscribe();
  }
}
