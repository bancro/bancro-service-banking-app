import { formErrorMessage } from 'app/core/http/request-error-message';
import { appliesToClientLegalForm } from 'app/core/utils/datatables';
/** Angular Imports */
import {
  ChangeDetectorRef,
  Component,
  OnInit,
  OnDestroy,
  QueryList,
  ViewChild,
  ViewChildren,
  ChangeDetectionStrategy,
} from '@angular/core';
import { Router, ActivatedRoute } from '@angular/router';
import { MatStepper } from '@angular/material/stepper';
import { forkJoin, of, Subject } from 'rxjs';
import { catchError, map, finalize, switchMap, takeUntil } from 'rxjs/operators';
import { draftState, OnboardingDraftsService } from './onboarding-drafts.service';

/** Custom Services */
import { ClientsService } from '../clients.service';

/** Custom Components */
import { ClientGeneralStepComponent } from '../client-stepper/client-general-step/client-general-step.component';
import { ClientFamilyMembersStepComponent } from '../client-stepper/client-family-members-step/client-family-members-step.component';
import { ClientAddressStepComponent } from '../client-stepper/client-address-step/client-address-step.component';
import { ClientDatatableStepComponent } from '../client-stepper/client-datatable-step/client-datatable-step.component';

/** Custom Services */
import { SettingsService } from 'app/settings/settings.service';

/**
 * Create Client Component.
 */
@Component({
  selector: 'mifosx-create-client',
  templateUrl: './create-client.component.html',
  styleUrls: ['./create-client.component.scss'],
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: false,
})
export class CreateClientComponent implements OnInit, OnDestroy {
  @ViewChild('clientStepper') stepper: MatStepper;
  draftId: string;
  draftRevision = 0;
  draftTitle = '';
  draftRows: any[] = [];
  draftTotal = 0;
  draftOffset = 0;
  draftBusy = false;
  draftListBusy = false;
  draftNotice = '';
  draftError = '';
  draftChoice: any;
  discardChoice: any;
  familyDraft: any[] = [];
  submitting = false;
  submissionLocked = false;
  submissionError = '';
  submissionNotice = '';
  submissionState = '';
  private destroyed = new Subject<void>();

  /** Client General Step */
  @ViewChild(ClientGeneralStepComponent, { static: true }) clientGeneralStep: ClientGeneralStepComponent;
  /** Client Family Members Step */
  @ViewChild('clientFamily') clientFamilyMembersStep: ClientFamilyMembersStepComponent;
  /** Client Address Step */
  @ViewChild('clientAddress') clientAddressStep: ClientAddressStepComponent;
  /** Get handle on dtclient tags in the template */
  @ViewChildren('dtclient') clientDatatables: QueryList<ClientDatatableStepComponent>;

  datatables: any = [];
  legalFormType = 1;

  /** Client Template */
  clientTemplate: any;
  /** Client Address Field Config */
  clientAddressFieldConfig: any;

  /**
   * Fetches client and address template from `resolve`
   * @param {ActivatedRoute} route Activated Route
   * @param {Router} router Router
   * @param {ClientsService} clientsService Clients Service
   * @param {SettingsService} settingsService Setting service
   */
  constructor(
    private route: ActivatedRoute,
    private router: Router,
    private clientsService: ClientsService,
    private settingsService: SettingsService,
    private drafts: OnboardingDraftsService,
    private changes: ChangeDetectorRef,
  ) {
    this.route.data.subscribe((data: { clientTemplate: any; clientAddressFieldConfig: any }) => {
      this.clientTemplate = data.clientTemplate;
      this.clientAddressFieldConfig = data.clientAddressFieldConfig;
      this.setDatatables();
    });
  }

  ngOnInit() {
    this.refreshDrafts();
  }

  refreshDrafts(offset: number = this.draftOffset) {
    if (this.draftListBusy || this.draftBusy) {
      return;
    }
    this.draftListBusy = true;
    this.drafts
      .list(offset)
      .pipe(
        switchMap((result) =>
          (result.items?.length
            ? forkJoin(
                result.items.map((draft: any) =>
                  this.drafts.submissionStatus(draft.id).pipe(
                    map((submission: any) => ({ ...draft, status: submission.status })),
                    catchError(() => of({ ...draft, status: 'unavailable' })),
                  ),
                ),
              )
            : of([])
          ).pipe(map((items) => ({ ...result, items }))),
        ),
        takeUntil(this.destroyed),
        finalize(() => (this.draftListBusy = false)),
      )
      .subscribe({
        next: (result) => {
          this.draftRows = result.items;
          this.draftTotal = result.total;
          this.draftOffset = offset;
        },
        error: () =>
          (this.draftError =
            'Customers / Saved drafts: the list could not be loaded. Your current entries are retained.'),
      });
  }

  saveDraft() {
    if (this.draftBusy || this.submitting || this.submissionLocked || !this.draftTitle.trim()) {
      return;
    }
    const state = this.collectDraftState();
    if (!this.draftId) {
      this.draftId = crypto.randomUUID();
    }
    this.draftBusy = true;
    this.draftError = '';
    this.draftNotice = '';
    this.drafts
      .save(this.draftId, {
        title: this.draftTitle.trim(),
        step: this.stepper.selectedIndex,
        revision: this.draftRevision,
        state,
      })
      .pipe(
        takeUntil(this.destroyed),
        finalize(() => {
          this.draftBusy = false;
        }),
      )
      .subscribe({
        next: (result) => {
          this.draftRevision = result.revision;
          this.draftNotice =
            'Draft saved. You can sign out and resume it here. No customer has been created or activated.';
          this.draftBusy = false;
          this.refreshDrafts(0);
        },
        error: (error) =>
          (this.draftError =
            error?.status === 409
              ? 'Customers / Save draft: this draft already exists or changed in another tab. Reload the saved draft before saving again. Your entries are retained.'
              : 'Customers / Save draft: saving could not be confirmed. Refresh the saved list before retrying. Your entries are retained.'),
      });
  }

  private collectDraftState(): any {
    const tables: any = {};
    this.clientDatatables?.forEach(
      (table) => (tables[table.datatableData.registeredTableName] = table.datatableForm.getRawValue()),
    );
    return draftState({
      general: this.clientGeneralForm.getRawValue(),
      family: this.clientFamilyMembersStep?.clientFamilyMembers || this.familyDraft,
      addresses: this.clientAddressStep?.clientAddressData || [],
      datatables: tables,
    });
  }

  resumeDraft() {
    if (!this.draftChoice || this.draftBusy || this.submitting || this.submissionLocked) {
      return;
    }
    const id = this.draftChoice.id;
    this.draftBusy = true;
    this.draftError = '';
    this.draftNotice = '';
    forkJoin({ draft: this.drafts.get(id), submission: this.drafts.submissionStatus(id) })
      .pipe(
        takeUntil(this.destroyed),
        finalize(() => (this.draftBusy = false)),
      )
      .subscribe({
        next: ({ draft: result, submission }) => {
          if (!['draft', 'correctable'].includes(submission.status)) {
            this.draftId = result.id;
            this.draftRevision = result.revision;
            this.draftTitle = result.title;
            this.draftChoice = null;
            this.handleSubmission(submission);
            return;
          }
          try {
            const state = draftState(result.state, true);
            if (
              !state.general ||
              !Array.isArray(state.family) ||
              !Array.isArray(state.addresses) ||
              !state.datatables
            ) {
              throw new Error('Unsupported draft');
            }
            const available = (this.clientTemplate.datatables || [])
              .filter((table: any) => appliesToClientLegalForm(table, state.general.legalFormId))
              .map((table: any) => table.registeredTableName);
            if (Object.keys(state.datatables).some((name) => !available.includes(name))) {
              throw new Error('A saved data table is no longer configured');
            }
            // Build conditional controls before applying values; date values remain calendar dates.
            const form = this.clientGeneralForm;
            form.reset({}, { emitEvent: false });
            form.get('legalFormId').setValue(state.general.legalFormId);
            form.get('active').setValue(state.general.active);
            form.get('addSavings').setValue(state.general.addSavings);
            form.get('officeId').setValue(state.general.officeId);
            form.patchValue(state.general, { emitEvent: false });
            this.changes.detectChanges();
            this.familyDraft = state.family;
            if (this.clientFamilyMembersStep) {
              this.clientFamilyMembersStep.clientFamilyMembers = state.family;
            }
            if (this.clientAddressStep) {
              this.clientAddressStep.clientAddressData = state.addresses;
            }
            this.clientDatatables?.forEach((table) => {
              const saved = state.datatables[table.datatableData.registeredTableName];
              table.datatableForm.reset();
              if (saved) {
                table.datatableForm.patchValue(saved);
              }
            });
            this.draftId = result.id;
            this.draftRevision = result.revision;
            this.draftTitle = result.title;
            this.changes.detectChanges();
            this.stepper.selectedIndex = Math.min(result.step, this.stepper.steps.length - 1);
            this.draftChoice = null;
            this.draftNotice =
              'Draft restored. Review the current product, office and required-field choices before submitting.';
          } catch {
            this.draftError =
              'Customers / Resume draft: the saved structure could not be restored. Keep the draft and contact your administrator.';
          }
        },
        error: () =>
          (this.draftError =
            'Customers / Resume draft: this draft is unavailable or outside your current access. Your entries are retained.'),
      });
  }

  discardDraft(): void {
    if (!this.discardChoice || this.draftBusy || this.submitting) {
      return;
    }
    const draft = this.discardChoice;
    this.draftBusy = true;
    this.drafts
      .discard(draft.id, draft.revision)
      .pipe(
        finalize(() => (this.draftBusy = false)),
        takeUntil(this.destroyed),
      )
      .subscribe({
        next: () => {
          this.discardChoice = null;
          this.draftBusy = false;
          if (this.draftId === draft.id) {
            this.draftId = undefined;
            this.draftRevision = 0;
          }
          this.draftNotice = 'Saved draft discarded. No customer record was deleted.';
          this.refreshDrafts();
        },
        error: () =>
          (this.draftError =
            'Customers / Discard draft: unable to discard this revision. Refresh the saved drafts and try again. Submitted requests are retained.'),
      });
  }

  ngOnDestroy() {
    this.destroyed.next();
    this.destroyed.complete();
  }

  /**
   * Retrieves general information about client.
   */
  get clientGeneralForm() {
    return this.clientGeneralStep.createClientForm;
  }

  /**
   * Retrieves the client object
   */
  get client() {
    if (this.clientTemplate.isAddressEnabled) {
      return {
        ...this.clientGeneralStep.clientGeneralDetails,
        ...(this.legalFormType === 1 ? this.clientFamilyMembersStep?.familyMembers : {}),
        ...this.clientAddressStep.address,
      };
    } else {
      return {
        ...this.clientGeneralStep.clientGeneralDetails,
        ...(this.legalFormType === 1 ? this.clientFamilyMembersStep?.familyMembers : {}),
      };
    }
  }

  areFormvalids(): boolean {
    return this.reviewIssues().length === 0;
  }

  setDatatables(): void {
    this.datatables = [];
    if (this.clientTemplate.datatables) {
      this.clientTemplate.datatables.forEach((datatable: any) => {
        if (appliesToClientLegalForm(datatable, this.legalFormType)) {
          this.datatables.push(datatable);
        }
      });
    }
  }

  legalFormChange(eventData: { legalForm: number }) {
    if (this.clientFamilyMembersStep) {
      this.familyDraft = this.clientFamilyMembersStep.clientFamilyMembers;
    }
    this.legalFormType = eventData.legalForm;
    this.setDatatables();
  }

  reviewIssues(): { section: string; message: string; step: number }[] {
    const issues: { section: string; message: string; step: number }[] = [];
    if (this.clientGeneralForm.invalid) {
      issues.push({
        section: 'General details',
        message: 'Complete the required fields and correct any invalid entries.',
        step: 0,
      });
    }
    let step = this.legalFormType === 1 ? 2 : 1;
    if (this.clientTemplate.isAddressEnabled) {
      if (!this.clientAddressStep?.address?.address?.length) {
        issues.push({ section: 'Address', message: 'Add at least one address.', step });
      }
      step++;
    }
    this.clientDatatables?.forEach((table) => {
      if (table.datatableForm.invalid) {
        issues.push({
          section: table.datatableData.registeredTableName,
          message: 'Complete the required fields.',
          step,
        });
      }
      step++;
    });
    return issues;
  }

  reviewSection(step: number) {
    if (step === 0) {
      this.clientGeneralForm.markAllAsTouched();
    }
    this.stepper.selectedIndex = step;
  }

  /**
   * Submits the create client form.
   */
  submit() {
    if (this.submitting || this.submissionLocked || this.draftBusy) {
      return;
    }
    const issues = this.reviewIssues();
    if (issues.length) {
      this.submissionError =
        'Customers / Create customer: complete the highlighted sections before submitting. Your entries are retained.';
      this.reviewSection(issues[0].step);
      return;
    }
    const locale = this.settingsService.language.code;
    const dateFormat = this.settingsService.dateFormat;
    const clientData = {
      ...this.client,
      dateFormat,
      locale,
    };

    if (this.clientTemplate.datatables && this.clientTemplate.datatables.length > 0) {
      const datatables: any[] = [];
      this.clientDatatables.forEach((clientDatatable: ClientDatatableStepComponent) => {
        datatables.push(clientDatatable.payload);
      });
      clientData['datatables'] = datatables;
    }

    this.submitting = true;
    this.submissionError = '';
    this.submissionNotice = '';
    this.draftId = this.draftId || crypto.randomUUID();
    this.draftTitle =
      this.draftTitle.trim() ||
      [clientData.fullname || clientData.firstname, clientData.lastname].filter(Boolean).join(' ') ||
      'Customer onboarding';
    this.drafts
      .save(this.draftId, {
        title: this.draftTitle,
        revision: this.draftRevision,
        step: this.stepper.selectedIndex,
        state: this.collectDraftState(),
      })
      .pipe(
        switchMap((saved) => {
          this.draftRevision = saved.revision;
          return this.drafts.submit(this.draftId, saved.revision, clientData);
        }),
        takeUntil(this.destroyed),
        finalize(() => (this.submitting = false)),
      )
      .subscribe({
        next: (response: any) => this.handleSubmission(response),
        error: (failure: any) => {
          this.submissionLocked = !failure?.status || failure.status >= 500 || [408, 409].includes(failure.status);
          this.submissionError =
            formErrorMessage(failure, 'Customers / Create customer') + ' Your entries are retained.';
        },
      });
  }

  private handleSubmission(response: any): void {
    this.submissionState = response?.status || 'uncertain';
    this.submissionLocked = !['draft', 'correctable'].includes(this.submissionState);
    this.submissionError = '';
    if (response?.status === 'created' && Number.isSafeInteger(response.clientId) && response.clientId > 0) {
      this.drafts.continuation = { draftId: this.draftId, clientId: response.clientId };
      const section = ['general', 'kyc-parties', 'documents', 'identities'].includes(response.section)
        ? response.section
        : 'general';
      this.router.navigate(['../', response.clientId, section], { relativeTo: this.route });
    } else if (response?.status === 'awaitingApproval') {
      this.submissionNotice =
        'Submitted for independent approval. Customer creation is not yet confirmed. Refresh the status after review.';
    } else if (response?.status === 'reserved') {
      this.submissionNotice =
        'Your submission was saved, but its completion is not confirmed. Resume the saved submission to finish the original request safely.';
    } else if (response?.status === 'rejected') {
      this.submissionNotice =
        'The creation request was rejected by the reviewer. Review the decision in the approval queue; this draft will not create another customer.';
    } else if (this.submissionLocked) {
      this.submissionNotice =
        'The submission outcome is not yet confirmed. Refresh the status before taking another action.';
    } else {
      this.submissionNotice =
        'No completed customer creation is recorded for this draft. Review your details before submitting.';
    }
  }

  checkSubmission(resume: boolean = false): void {
    if (!this.draftId || this.submitting || this.draftBusy) {
      return;
    }
    this.submitting = true;
    const request =
      resume && this.submissionState === 'reserved'
        ? this.drafts.submit(this.draftId, this.draftRevision, {})
        : this.drafts.submissionStatus(this.draftId);
    request
      .pipe(
        takeUntil(this.destroyed),
        finalize(() => (this.submitting = false)),
      )
      .subscribe({
        next: (response) => this.handleSubmission(response),
        error: () => {
          this.submissionError =
            'Customers / Submission status: unable to confirm the result. Your saved draft is retained. Refresh the status when the connection is available.';
        },
      });
  }
}
