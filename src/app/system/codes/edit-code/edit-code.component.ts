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
@Component({
  selector: 'mifosx-edit-code',
  templateUrl: './edit-code.component.html',
  styleUrls: ['./edit-code.component.scss'],
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: false,
})
export class EditCodeComponent implements OnInit, OnDestroy {
  codeForm: UntypedFormGroup;
  codeData: any = {};
  pending = false;
  error = '';
  notice = '';
  private destroyed = new Subject<void>();
  private request: Subscription;
  constructor(
    private formBuilder: UntypedFormBuilder,
    private systemService: SystemService,
    private route: ActivatedRoute,
    private router: Router,
    private auth: AuthenticationService,
  ) {
    route.data.pipe(takeUntil(this.destroyed)).subscribe((data) => {
      this.request?.unsubscribe();
      this.codeData = data.code || {};
      this.pending = false;
      this.error = '';
      this.notice = '';
      if (this.codeForm) {
        this.createCodeForm();
      }
    });
  }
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
    return (
      (permissions.includes('ALL_FUNCTIONS') || permissions.includes('UPDATE' + '_CODE')) &&
      !!this.codeData.id &&
      !this.codeData.systemDefined
    );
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
    if (!this.codeForm.dirty || name === this.codeData.name) {
      return;
    }
    this.pending = true;
    this.error = '';
    this.request = this.systemService
      .updateCode({ name }, this.codeData.id)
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
          this.router.navigate(['/system/codes', result.resourceId]);
        },
        error: () =>
          (this.error =
            'The code could not be saved. Check for an existing code with the same name. Your input is retained.'),
      });
  }
  cancel(): void {
    if (!this.pending) {
      this.router.navigate(['/system/codes', this.codeData.id]);
    }
  }
  ngOnDestroy(): void {
    this.destroyed.next();
    this.destroyed.complete();
  }
}
