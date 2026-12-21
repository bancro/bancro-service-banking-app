import {
  Component,
  TemplateRef,
  ElementRef,
  ViewChild,
  AfterViewInit,
  OnDestroy,
  ChangeDetectionStrategy,
} from '@angular/core';
import { UntypedFormBuilder } from '@angular/forms';
import { Router, ActivatedRoute } from '@angular/router';
import { MatDialog } from '@angular/material/dialog';
import { takeUntil } from 'rxjs/operators';
import { AuthenticationService } from 'app/core/authentication/authentication.service';
import { SettingsService } from 'app/settings/settings.service';
import { AccountingService } from '../accounting.service';
import { JournalPostingFormDirective } from '../journal-posting-form';
import { PopoverService } from '../../configuration-wizard/popover/popover.service';
import { ConfigurationWizardService } from '../../configuration-wizard/configuration-wizard.service';
import { NextStepDialogComponent } from '../../configuration-wizard/next-step-dialog/next-step-dialog.component';
@Component({
  selector: 'mifosx-create-journal-entry',
  templateUrl: './create-journal-entry.component.html',
  styleUrls: ['./create-journal-entry.component.scss'],
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: false,
})
export class CreateJournalEntryComponent extends JournalPostingFormDirective implements AfterViewInit, OnDestroy {
  @ViewChild('createJournalFormRef') createJournalFormRef: ElementRef<any>;
  @ViewChild('templateCreateJournalFormRef') templateCreateJournalFormRef: TemplateRef<any>;
  private wizardTimer: number;
  constructor(
    fb: UntypedFormBuilder,
    service: AccountingService,
    settings: SettingsService,
    route: ActivatedRoute,
    router: Router,
    auth: AuthenticationService,
    private dialog: MatDialog,
    public configurationWizardService: ConfigurationWizardService,
    private popoverService: PopoverService,
  ) {
    super(fb, service, settings, route, router, auth);
  }
  get journalEntryForm() {
    return this.form;
  }
  /**
   * Popover function
   * @param template TemplateRef<any>.
   * @param target HTMLElement | ElementRef<any>.
   * @param position String.
   * @param backdrop Boolean.
   */
  showPopover(
    template: TemplateRef<any>,
    target: HTMLElement | ElementRef<any>,
    position: string,
    backdrop: boolean,
  ): void {
    this.wizardTimer = window.setTimeout(() => this.popoverService.open(template, target, position, backdrop, {}), 200);
  }

  /**
   * To show popover.
   */
  ngAfterViewInit() {
    if (this.configurationWizardService.showCreateJournalEntries === true) {
      this.wizardTimer = window.setTimeout(() => {
        this.showPopover(this.templateCreateJournalFormRef, this.createJournalFormRef.nativeElement, 'top', true);
      });
    }
  }

  /**
   * opens dialog for next step Configuration Wizard.
   */
  nextStep() {
    this.configurationWizardService.showCreateJournalEntries = false;
    this.openNextStepDialog();
  }

  /**
   * Next Step (Create journal entry Accounting Page) Configuration Wizard.
   */
  previousStep() {
    this.router.navigate(['/accounting']);
  }

  /**
   * Next Step (Products) Dialog Configuration Wizard.
   */
  openNextStepDialog() {
    const nextStepDialogRef = this.dialog.open(NextStepDialogComponent, {
      data: {
        nextStepName: 'Setup Products',
        previousStepName: 'Accounting',
        stepPercentage: 74,
      },
    });
    nextStepDialogRef
      .afterClosed()
      .pipe(takeUntil(this.destroyed))
      .subscribe((response: { nextStep: boolean }) => {
        if (response?.nextStep) {
          this.configurationWizardService.showCreateJournalEntries = false;
          this.configurationWizardService.showCharges = true;
          this.router.navigate(['/products']);
        } else {
          this.configurationWizardService.showCreateJournalEntries = false;
          this.router.navigate(['/home']);
        }
      });
  }
  override ngOnDestroy(): void {
    window.clearTimeout(this.wizardTimer);
    super.ngOnDestroy();
  }
}
