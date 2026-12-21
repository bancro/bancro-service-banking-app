import {
  Component,
  OnDestroy,
  OnInit,
  AfterViewInit,
  ViewChild,
  TemplateRef,
  ElementRef,
  ChangeDetectionStrategy,
} from '@angular/core';
import { UntypedFormBuilder, UntypedFormGroup, Validators } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { Subject, Subscription } from 'rxjs';
import { finalize, takeUntil, timeout } from 'rxjs/operators';
import { AuthenticationService } from 'app/core/authentication/authentication.service';
import { SystemService } from '../../system.service';
import { ConfigurationWizardService } from '../../../configuration-wizard/configuration-wizard.service';
import { PopoverService } from '../../../configuration-wizard/popover/popover.service';
@Component({
  selector: 'mifosx-create-code',
  templateUrl: './create-code.component.html',
  styleUrls: ['./create-code.component.scss'],
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: false,
})
export class CreateCodeComponent implements OnInit, OnDestroy, AfterViewInit {
  codeForm: UntypedFormGroup;
  codeData: any = {};
  pending = false;
  error = '';
  notice = '';
  private destroyed = new Subject<void>();
  private request: Subscription;
  private timer: ReturnType<typeof setTimeout>;
  @ViewChild('codeFormRef') codeFormRef: ElementRef<any>;
  @ViewChild('templateCodeFormRef') templateCodeFormRef: TemplateRef<any>;
  constructor(
    private formBuilder: UntypedFormBuilder,
    private systemService: SystemService,
    private route: ActivatedRoute,
    private router: Router,
    private auth: AuthenticationService,
    public configurationWizardService: ConfigurationWizardService,
    private popoverService: PopoverService,
  ) {}
  ngOnInit(): void {
    this.createCodeForm();
  }
  createCodeForm(): void {
    this.codeForm = this.formBuilder.group({
      name: [this.codeData.name || '', [Validators.required, Validators.pattern(/\S/), Validators.maxLength(100)]],
    });
  }
  get canSave(): boolean {
    const permissions = this.auth.getCredentials()?.permissions || [];
    return permissions.includes('ALL_FUNCTIONS') || permissions.includes('CREATE' + '_CODE');
  }
  submit(): void {
    if (this.pending || this.notice || !this.canSave) {
      return;
    }
    this.codeForm.markAllAsTouched();
    if (this.codeForm.invalid) {
      return;
    }
    const name = this.codeForm.value.name.trim();
    this.pending = true;
    this.error = '';
    this.request = this.systemService
      .createCode({ name })
      .pipe(
        timeout(30000),
        takeUntil(this.destroyed),
        finalize(() => (this.pending = false)),
      )
      .subscribe({
        next: (result: any) => {
          if (!result?.resourceId) {
            this.notice = 'Request submitted for approval. Return to the directory to review its status.';
            return;
          }
          if (this.configurationWizardService.showSystemCodesForm) {
            this.nextStep();
            return;
          }
          this.router.navigate(['/system/codes', result.resourceId]);
        },
        error: () =>
          (this.error =
            'The code could not be saved. Check for an existing code with the same name. Your input is retained.'),
      });
  }
  cancel(): void {
    if (!this.pending) {
      this.router.navigate(['/system/codes']);
    }
  }
  ngOnDestroy(): void {
    this.destroyed.next();
    this.destroyed.complete();
    clearTimeout(this.timer);
  }
  ngAfterViewInit(): void {
    if (this.configurationWizardService.showSystemCodesForm) {
      this.timer = setTimeout(
        () => this.popoverService.open(this.templateCodeFormRef, this.codeFormRef, 'right', true, {}),
        200,
      );
    }
  }
  /**
   * Next Step (Roles and Permission) Configuration Wizard.
   */
  nextStep() {
    this.configurationWizardService.showSystemCodesForm = false;
    this.configurationWizardService.showRolesandPermission = true;
    this.router.navigate(['/system']);
  }

  /**
   * Previous Step (Manage Codes Page) Configuration Wizard.
   */
  previousStep() {
    this.configurationWizardService.showSystemCodesForm = false;
    this.configurationWizardService.showSystemCodesList = true;
    this.router.navigate(['/system/codes']);
  }
}
