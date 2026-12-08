/** Angular Imports */
import { Component, OnInit, OnDestroy } from '@angular/core';
import { UntypedFormGroup, UntypedFormBuilder, Validators } from '@angular/forms';
import { Router, ActivatedRoute } from '@angular/router';

import { Subject } from 'rxjs';
import { finalize, takeUntil, timeout } from 'rxjs/operators';
import { AuthenticationService } from 'app/core/authentication/authentication.service';

/** Custom Services */
import { OrganizationService } from '../../organization.service';
import { SettingsService } from 'app/settings/settings.service';
import { Dates } from 'app/core/utils/dates';

/**
 * Create teller component.
 */

@Component({
  selector: 'mifosx-edit-teller',
  templateUrl: './edit-teller.component.html',
  styleUrls: ['./edit-teller.component.scss'],
})
export class EditTellerComponent implements OnInit, OnDestroy {
  saving = false;
  saveError = '';
  notice = '';
  uncertain = false;
  private destroyed = new Subject<void>();

  /** Minimum date allowed. */
  minDate = new Date(2000, 0, 1);
  /** Maximum date allowed. */
  maxDate = new Date();
  /** Teller form. */
  tellerForm: UntypedFormGroup;
  /** Office data. */
  officeData: any;
  /** TellerStatuses data. */
  tellerStatusesData: any;
  /** Teller data. */
  tellerData: any;

  /**
   * Retrieves the offices data from `resolve`.
   * @param {FormBuilder} formBuilder Form Builder.
   * @param {OrganizationService} organizationService Organization Service.
   * @param {SettingsService} settingsService Settings Service.
   * @param {ActivatedRoute} route Activated Route.
   * @param {Router} router Router for navigation.
   * @param {Dates} dateUtils Date Utils to format date.
   */
  constructor(
    private formBuilder: UntypedFormBuilder,
    private organizationService: OrganizationService,
    private settingsService: SettingsService,
    private route: ActivatedRoute,
    private router: Router,
    private dateUtils: Dates,
    private auth: AuthenticationService,
  ) {
    this.route.data.pipe(takeUntil(this.destroyed)).subscribe((data: { teller: any; offices: any }) => {
      this.tellerData = { ...data.teller };
      this.officeData = data.offices;
    });

    if (this.tellerData.status) {
      if (this.tellerData.status === 'ACTIVE') {
        this.tellerData.status = 300;
      } else {
        this.tellerData.status = 400;
      }
    }
    this.tellerStatusesData = [
      { id: 300, code: '300', value: 'Active' },
      { id: 400, code: '400', value: 'Inactive' },
    ];
  }

  /**
   * Creates the Edit teller form.
   */
  ngOnInit() {
    this.maxDate = this.settingsService.maxFutureDate;
    this.createEditTellerForm();
  }

  /**
   * Edit teller form.
   */
  createEditTellerForm() {
    this.tellerForm = this.formBuilder.group({
      officeId: [{ value: this.tellerData.officeId, disabled: true }],
      name: [this.tellerData.name, [Validators.required, Validators.pattern('(^[A-Za-z]).*')]],
      description: [this.tellerData.description],
      startDate: [
        this.tellerData.startDate && this.dateUtils.parseDate(this.tellerData.startDate),
        Validators.required,
      ],
      endDate: [this.tellerData.endDate && this.dateUtils.parseDate(this.tellerData.endDate)],
      status: [this.tellerData.status, Validators.required],
    });
  }

  /**
   * Submits the teller form and edits teller,
   * if successful redirects to tellers.
   */
  submit() {
    const permissions = this.auth.getCredentials()?.permissions || [];
    if (
      this.saving ||
      this.uncertain ||
      this.notice ||
      !(permissions.includes('ALL_FUNCTIONS') || permissions.includes('UPDATE_TELLER'))
    ) {
      return;
    }
    if (this.tellerForm.invalid) {
      this.tellerForm.markAllAsTouched();
      return;
    }
    if (
      ![300, 400].includes(this.tellerForm.value.status) ||
      !this.officeData?.some((office: any) => office.id === this.tellerData.officeId)
    ) {
      this.saveError = 'Choose an available office and a valid teller status.';
      return;
    }
    this.saving = true;
    this.saveError = '';
    const tellerFormData = { ...this.tellerForm.value, name: this.tellerForm.value.name.trim() };
    const locale = this.settingsService.language.code;
    const dateFormat = this.settingsService.dateFormat;
    const prevStartDate: Date = this.tellerForm.value.startDate;
    const prevEndDate: Date = this.tellerForm.value.endDate;
    if (tellerFormData.startDate instanceof Date) {
      tellerFormData.startDate = this.dateUtils.formatDate(prevStartDate, dateFormat);
    }
    if (tellerFormData.endDate instanceof Date) {
      tellerFormData.endDate = this.dateUtils.formatDate(prevEndDate, dateFormat);
    }
    const data = {
      ...tellerFormData,
      officeId: this.tellerData.officeId,
      dateFormat,
      locale,
    };
    this.organizationService
      .updateTeller(this.tellerData.id, data)
      .pipe(
        timeout(30000),
        takeUntil(this.destroyed),
        finalize(() => (this.saving = false)),
      )
      .subscribe({
        next: (response: any) => {
          this.saving = false;
          if (response?.commandId && !response?.resourceId) {
            this.notice = 'Teller request received. Check maker-checker approvals before submitting another request.';
            return;
          }
          if (
            !Number.isSafeInteger(response?.resourceId) ||
            response.resourceId <= 0 ||
            response.resourceId !== this.tellerData.id
          ) {
            this.uncertain = true;
            this.saveError = 'Save outcome is unconfirmed. Check the teller directory and approvals before retrying.';
            return;
          }
          this.notice = 'Teller saved.';
          this.router.navigate(['../../', response.resourceId], { relativeTo: this.route });
        },
        error: (error) => {
          this.saving = false;
          this.uncertain = !error?.status || error.status >= 500;
          this.saveError = this.uncertain
            ? 'Save outcome is unconfirmed. Check the teller directory and approvals before retrying.'
            : error?.error?.errors?.[0]?.defaultUserMessage ||
              'Unable to save the teller. Review the details and try again.';
        },
      });
  }
  ngOnDestroy(): void {
    this.destroyed.next();
    this.destroyed.complete();
  }
}
