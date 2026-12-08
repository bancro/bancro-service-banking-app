import { Component, OnDestroy, OnInit } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { MatDialog } from '@angular/material/dialog';
import { Subject } from 'rxjs';
import { finalize, takeUntil, timeout } from 'rxjs/operators';
import { AuthenticationService } from 'app/core/authentication/authentication.service';
import { OrganizationService } from 'app/organization/organization.service';
import { DeleteDialogComponent } from '../../../shared/delete-dialog/delete-dialog.component';
@Component({
  selector: 'mifosx-view-teller',
  templateUrl: './view-teller.component.html',
  styleUrls: ['./view-teller.component.scss'],
})
export class ViewTellerComponent implements OnInit, OnDestroy {
  tellerData: any;
  saving = false;
  confirming = false;
  uncertain = false;
  error = '';
  notice = '';
  private destroyed = new Subject<void>();
  constructor(
    private organizationService: OrganizationService,
    private route: ActivatedRoute,
    private router: Router,
    public dialog: MatDialog,
    private auth: AuthenticationService,
  ) {}
  ngOnInit(): void {
    this.route.data.pipe(takeUntil(this.destroyed)).subscribe((data) => {
      this.tellerData = data.teller;
      this.error = data.teller?.id ? '' : 'Teller details could not be loaded. Return to the directory and retry.';
    });
  }
  private canDelete(): boolean {
    const p = this.auth.getCredentials()?.permissions || [];
    return p.includes('ALL_FUNCTIONS') || p.includes('DELETE_TELLER');
  }
  deleteTeller(): void {
    if (!this.tellerData?.id || !this.canDelete() || this.saving || this.confirming || this.uncertain || this.notice) {
      return;
    }
    const id = this.tellerData.id;
    this.confirming = true;
    this.dialog
      .open(DeleteDialogComponent, { data: { deleteContext: 'teller ' + this.tellerData.name } })
      .afterClosed()
      .pipe(
        takeUntil(this.destroyed),
        finalize(() => (this.confirming = false)),
      )
      .subscribe((response) => {
        if (!response?.delete || !this.canDelete() || id !== this.tellerData?.id) {
          return;
        }
        this.saving = true;
        this.error = '';
        this.organizationService
          .deleteTeller(String(id))
          .pipe(
            timeout(30000),
            takeUntil(this.destroyed),
            finalize(() => (this.saving = false)),
          )
          .subscribe({
            next: (result) => {
              if (result?.resourceId === id) {
                this.notice = 'Teller deleted.';
                this.router.navigate(['/organization/tellers']);
              } else if (result?.commandId && !result?.resourceId) {
                this.notice = 'Deletion is awaiting approval. Check maker-checker requests.';
              } else {
                this.uncertain = true;
                this.error = 'Deletion outcome is unconfirmed. Check the directory and approvals before retrying.';
              }
            },
            error: (err) => {
              this.uncertain = !err?.status || err.status >= 500;
              this.error = this.uncertain
                ? 'Deletion outcome is unconfirmed. Check the directory and approvals before retrying.'
                : err?.error?.errors?.[0]?.defaultUserMessage ||
                  'The teller could not be deleted. Review its assigned cashiers and try again.';
            },
          });
      });
  }
  ngOnDestroy(): void {
    this.destroyed.next();
    this.destroyed.complete();
  }
}
