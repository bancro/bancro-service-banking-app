import { Component, OnDestroy, OnInit, ChangeDetectionStrategy } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { MatDialog } from '@angular/material/dialog';
import { Subject, Subscription } from 'rxjs';
import { takeUntil } from 'rxjs/operators';
import { AuthenticationService } from 'app/core/authentication/authentication.service';
import { TemplatesService } from '../templates.service';
import { DeleteDialogComponent } from 'app/shared/delete-dialog/delete-dialog.component';
@Component({
  selector: 'mifosx-view-template',
  templateUrl: './view-template.component.html',
  styleUrls: ['./view-template.component.scss'],
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: false,
})
export class ViewTemplateComponent implements OnInit, OnDestroy {
  templateData: any;
  templateId = '';
  loading = false;
  pending = false;
  confirming = false;
  error = '';
  private request: Subscription;
  private destroyed = new Subject<void>();
  constructor(
    private route: ActivatedRoute,
    private templatesService: TemplatesService,
    private router: Router,
    private dialog: MatDialog,
    private auth: AuthenticationService,
  ) {}
  can(action: string): boolean {
    const p = this.auth.getCredentials()?.permissions || [];
    return p.includes('ALL_FUNCTIONS') || p.includes(action + '_TEMPLATE');
  }
  ngOnInit(): void {
    this.route.paramMap.pipe(takeUntil(this.destroyed)).subscribe((params) => {
      this.templateId = params.get('id') || this.route.parent?.snapshot.paramMap.get('id') || '';
      this.load();
    });
  }
  load(): void {
    if (this.pending) {
      return;
    }
    this.request?.unsubscribe();
    this.loading = true;
    this.error = '';
    this.templateData = null;
    if (!this.templateId) {
      this.loading = false;
      this.error = 'The template reference is missing.';
      return;
    }
    this.request = this.templatesService
      .getTemplate(this.templateId)
      .pipe(takeUntil(this.destroyed))
      .subscribe({
        next: (data) => {
          this.templateData = data;
          this.loading = false;
        },
        error: () => {
          this.loading = false;
          this.error = 'This template could not be loaded. It may have been removed, or access may have changed.';
        },
      });
  }
  delete(): void {
    if (!this.can('DELETE') || this.pending || this.confirming || !this.templateData) {
      return;
    }
    this.confirming = true;
    const id = this.templateData.id;
    this.dialog
      .open(DeleteDialogComponent, { data: { deleteContext: 'template ' + this.templateData.name } })
      .afterClosed()
      .pipe(takeUntil(this.destroyed))
      .subscribe((response) => {
        this.confirming = false;
        if (!response?.delete || !this.can('DELETE') || this.pending || id !== this.templateData?.id) {
          return;
        }
        this.pending = true;
        this.error = '';
        this.templatesService
          .deleteTemplate(String(id))
          .pipe(takeUntil(this.destroyed))
          .subscribe({
            next: () => {
              this.pending = false;
              this.router.navigate(['/templates']);
            },
            error: () => {
              this.pending = false;
              this.error = 'The template could not be deleted. It is still available for review.';
            },
          });
      });
  }
  ngOnDestroy(): void {
    this.request?.unsubscribe();
    this.destroyed.next();
    this.destroyed.complete();
  }
}
