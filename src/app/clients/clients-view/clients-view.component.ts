import { DocumentPreviewComponent } from 'app/shared/document-preview.component';
import { appliesToClientLegalForm } from 'app/core/utils/datatables';
/** Angular Imports */
import { Component, HostListener, OnInit, OnDestroy, ChangeDetectionStrategy } from '@angular/core';
import { Subject } from 'rxjs';
import { filter, takeUntil } from 'rxjs/operators';
import { ActivatedRoute, NavigationEnd, Router } from '@angular/router';
import { DomSanitizer } from '@angular/platform-browser';
import { MatDialog } from '@angular/material/dialog';

/** Custom Dialogs */
import { UnassignStaffDialogComponent } from './custom-dialogs/unassign-staff-dialog/unassign-staff-dialog.component';
import { UploadSignatureDialogComponent } from './custom-dialogs/upload-signature-dialog/upload-signature-dialog.component';
import { ViewSignatureDialogComponent } from './custom-dialogs/view-signature-dialog/view-signature-dialog.component';
import { DeleteSignatureDialogComponent } from './custom-dialogs/delete-signature-dialog/delete-signature-dialog.component';
import { DeleteDialogComponent } from 'app/shared/delete-dialog/delete-dialog.component';
import { UploadImageDialogComponent } from './custom-dialogs/upload-image-dialog/upload-image-dialog.component';
import { CaptureImageDialogComponent } from './custom-dialogs/capture-image-dialog/capture-image-dialog.component';

/** Custom Services */
import { ClientsService } from '../clients.service';
import { OnboardingDraftsService } from '../create-client/onboarding-drafts.service';
import { AlertService } from 'app/core/alert/alert.service';

@Component({
  selector: 'mifosx-clients-view',
  templateUrl: './clients-view.component.html',
  styleUrls: ['./clients-view.component.scss'],
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: false,
})
export class ClientsViewComponent implements OnInit, OnDestroy {
  clientViewData: any;
  clientDatatables: any;
  clientImage: any;
  private readonly destroyed = new Subject<void>();
  private readonly clientChanged = new Subject<void>();
  clientTemplateData: any;
  openClientMenu = '';
  private clientMenuTrigger: HTMLElement;
  onboardingNotice = '';
  private lastOnboardingSection = '';
  get continuingOnboarding(): boolean {
    return !!this.drafts?.continuation && this.drafts.continuation.clientId === this.clientViewData?.id;
  }

  get clientSectionGroup(): string {
    const section = this.router.url.split('/')[3]?.split('?')[0];
    if (['kyc-parties', 'identities', 'documents'].includes(section)) {
      return 'evidence';
    }
    if (['notes', 'datatables'].includes(section)) {
      return 'forms';
    }
    return 'profile';
  }

  toggleClientMenu(name: string, event: MouseEvent): void {
    this.clientMenuTrigger = event.currentTarget as HTMLElement;
    this.openClientMenu = this.openClientMenu === name ? '' : name;
  }

  closeClientMenu(restoreFocus: boolean = false): void {
    this.openClientMenu = '';
    if (restoreFocus) {
      this.clientMenuTrigger?.focus();
    }
  }

  @HostListener('document:click', ['$event'])
  onOutsideClientMenu(event: MouseEvent): void {
    if (!(event.target as HTMLElement).closest('.client-menu-root')) {
      this.closeClientMenu();
    }
  }

  @HostListener('document:keydown.escape')
  onClientMenuEscape(): void {
    if (this.openClientMenu) {
      this.closeClientMenu(true);
    }
  }

  onClientMenuFocusOut(event: FocusEvent): void {
    if (event.relatedTarget && !(event.currentTarget as HTMLElement).contains(event.relatedTarget as Node)) {
      this.closeClientMenu();
    }
  }

  constructor(
    private route: ActivatedRoute,
    private router: Router,
    private clientsService: ClientsService,
    private _sanitizer: DomSanitizer,
    public dialog: MatDialog,
    private drafts?: OnboardingDraftsService,
    private alerts?: AlertService,
  ) {}

  ngOnInit() {
    this.router.events
      ?.pipe(
        filter((event) => event instanceof NavigationEnd),
        takeUntil(this.destroyed),
      )
      .subscribe(() => this.rememberOnboardingSection());
    this.route.data
      .pipe(takeUntil(this.destroyed))
      .subscribe((data: { clientViewData: any; clientTemplateData: any; clientDatatables: any }) => {
        const changed = this.clientViewData?.id !== data.clientViewData.id;
        if (changed) {
          this.clientChanged.next();
          this.clientImage = null;
          this.openClientMenu = '';
          this.lastOnboardingSection = '';
          this.onboardingNotice = '';
        }
        this.clientViewData = data.clientViewData;
        this.clientDatatables = (data.clientDatatables || []).filter((table: any) =>
          appliesToClientLegalForm(table, data.clientViewData.legalForm?.id || data.clientViewData.legalFormId || 1),
        );
        this.clientTemplateData = data.clientTemplateData;
        this.rememberOnboardingSection();
        if (changed) {
          this.clientsService
            .getClientProfileImage(this.clientViewData.id)
            .pipe(takeUntil(this.clientChanged))
            .subscribe({
              next: (base64Image: any) => {
                this.clientImage = this._sanitizer.bypassSecurityTrustResourceUrl(base64Image);
              },
              error: () => {
                this.clientImage = null;
              },
            });
        }
      });
  }

  ngOnDestroy() {
    this.destroyed.next();
    this.clientChanged.next();
    this.destroyed.complete();
    this.clientChanged.complete();
  }

  private rememberOnboardingSection(): void {
    if (!this.continuingOnboarding) {
      return;
    }
    const section = this.router.url.split('/')[3]?.split('?')[0] || 'general';
    if (
      !['general', 'kyc-parties', 'documents', 'identities'].includes(section) ||
      section === this.lastOnboardingSection
    ) {
      return;
    }
    this.lastOnboardingSection = section;
    const currentClient = this.clientViewData.id;
    this.drafts
      .rememberSection(this.drafts.continuation.draftId, section)
      .pipe(takeUntil(this.destroyed), takeUntil(this.clientChanged))
      .subscribe({
        next: () => {
          if (this.clientViewData.id === currentClient) {
            this.onboardingNotice =
              'Your last onboarding section is saved. Resume from Saved onboarding drafts after signing in again.';
          }
        },
        error: () => {
          if (this.clientViewData.id === currentClient) {
            this.lastOnboardingSection = '';
            this.onboardingNotice =
              'Your customer details remain saved. The last-section bookmark could not be saved; resume from the customer profile.';
          }
        },
      });
  }

  previewPhoto(): void {
    if (this.clientImage) {
      this.dialog.open(DocumentPreviewComponent, {
        width: '800px',
        maxWidth: '94vw',
        data: { title: 'Customer photo', image: this.clientImage },
      });
    }
  }

  isActive(): boolean {
    return this.clientViewData.status.value === 'Active';
  }

  /**
   * Performs action button/option action.
   * @param {string} name action name.
   */
  doAction(name: string) {
    this.closeClientMenu(true);
    switch (name) {
      case 'Assign Staff':
      case 'Close':
      case 'Survey':
      case 'Reject':
      case 'Activate':
      case 'Withdraw':
      case 'Update Default Savings':
      case 'Transfer Client':
      case 'Undo Transfer':
      case 'Accept Transfer':
      case 'Reject Transfer':
      case 'Reactivate':
      case 'Undo Rejection':
      case 'Add Charge':
      case 'Create Collateral':
      case 'Create Self Service User':
      case 'Client Screen Reports':
        this.router.navigate([`actions/${name}`], { relativeTo: this.route });
        break;
      case 'Unassign Staff':
        this.unassignStaff();
        break;
      case 'Delete':
        this.deleteClient();
        break;
      case 'View Signature':
        this.viewSignature();
        break;
      case 'Upload Signature':
        this.uploadSignature();
        break;
      case 'Delete Signature':
        this.deleteSignature();
        break;
      case 'Capture Image':
        this.captureProfileImage();
        break;
      case 'Upload Image':
        this.uploadProfileImage();
        break;
      case 'Delete Image':
        this.deleteProfileImage();
        break;
      case 'Create Standing Instructions':
        const createStandingInstructionsQueryParams: any = {
          officeId: this.clientViewData.officeId,
          accountType: 'fromsavings',
        };
        this.router.navigate(['standing-instructions/create-standing-instructions'], {
          relativeTo: this.route,
          queryParams: createStandingInstructionsQueryParams,
        });
        break;
      case 'View Standing Instructions':
        const viewStandingInstructionsQueryParams: any = {
          officeId: this.clientViewData.officeId,
          accountType: 'fromsavings',
        };
        this.router.navigate(['standing-instructions/list-standing-instructions'], {
          relativeTo: this.route,
          queryParams: viewStandingInstructionsQueryParams,
        });
        break;
    }
  }

  /**
   * Refetches data for the component
   * TODO: Replace by a custom reload component instead of hard-coded back-routing.
   */
  reload() {
    const url: string = this.router.url;
    this.router.navigateByUrl(`/clients`, { skipLocationChange: true }).then(() => this.router.navigate([url]));
  }

  /**
   * Deletes the client
   */
  private deleteClient() {
    const deleteClientDialogRef = this.dialog.open(DeleteDialogComponent, {
      data: { deleteContext: `client with id: ${this.clientViewData.id}` },
    });
    deleteClientDialogRef
      .afterClosed()
      .pipe(takeUntil(this.clientChanged))
      .subscribe((response: any) => {
        if (response?.delete) {
          this.clientsService
            .deleteClient(this.clientViewData.id)
            .pipe(takeUntil(this.clientChanged))
            .subscribe(() => {
              this.router.navigate(['/clients'], { relativeTo: this.route });
            });
        }
      });
  }

  /**
   * Unassign's the client's staff.
   */
  private unassignStaff() {
    const unAssignStaffDialogRef = this.dialog.open(UnassignStaffDialogComponent);
    unAssignStaffDialogRef
      .afterClosed()
      .pipe(takeUntil(this.clientChanged))
      .subscribe((response: { confirm: any }) => {
        if (response.confirm) {
          this.clientsService
            .executeClientCommand(this.clientViewData.id, 'unassignStaff', { staffId: this.clientViewData.staffId })
            .pipe(takeUntil(this.clientChanged))
            .subscribe(() => {
              this.reload();
            });
        }
      });
  }

  /**
   * Shows client signature in a dialog
   */
  private viewSignature() {
    this.clientsService
      .getClientDocuments(this.clientViewData.id)
      .pipe(takeUntil(this.clientChanged))
      .subscribe((documents: any) => {
        const viewSignatureDialogRef = this.dialog.open(ViewSignatureDialogComponent, {
          width: '560px',
          maxWidth: 'calc(100vw - 24px)',
          maxHeight: 'calc(100vh - 24px)',
          data: {
            documents: documents,
            id: this.clientViewData.id,
          },
        });
        viewSignatureDialogRef
          .afterClosed()
          .pipe(takeUntil(this.clientChanged))
          .subscribe((response: any) => {
            if (response?.upload) {
              this.uploadSignature();
            } else if (response?.delete) {
              this.deleteSignature();
            }
          });
      });
  }

  /**
   * Uploads client signature
   */
  private uploadSignature() {
    const uploadSignatureDialogRef = this.dialog.open(UploadSignatureDialogComponent, {
      width: '560px',
      maxWidth: 'calc(100vw - 24px)',
      maxHeight: 'calc(100vh - 24px)',
      data: { clientId: this.clientViewData.id, clientName: this.clientViewData.displayName },
    });
    uploadSignatureDialogRef
      .afterClosed()
      .pipe(takeUntil(this.clientChanged))
      .subscribe((result: { uploaded?: boolean }) => {
        if (result?.uploaded) {
          this.alerts?.alert({
            type: 'Success',
            message: 'Customers / Signature: Signature uploaded successfully. Use View signature to reopen it.',
          });
          this.reload();
        }
      });
  }

  /**
   * Deletes client signature
   */
  private deleteSignature() {
    this.clientsService
      .getClientDocuments(this.clientViewData.id)
      .pipe(takeUntil(this.clientChanged))
      .subscribe((documents: any) => {
        const deleteSignatureDialogRef = this.dialog.open(DeleteSignatureDialogComponent, {
          data: documents,
        });
        deleteSignatureDialogRef
          .afterClosed()
          .pipe(takeUntil(this.clientChanged))
          .subscribe((response: any) => {
            if (response?.delete) {
              this.clientsService
                .deleteClientDocument(this.clientViewData.id, response.id)
                .pipe(takeUntil(this.clientChanged))
                .subscribe(() => {
                  this.reload();
                });
            } else if (response?.upload) {
              this.uploadSignature();
            }
          });
      });
  }

  /**
   * Captures clients profile image.
   */
  private captureProfileImage() {
    const captureImageDialogRef = this.dialog.open(CaptureImageDialogComponent);
    captureImageDialogRef
      .afterClosed()
      .pipe(takeUntil(this.clientChanged))
      .subscribe((imageURL: string) => {
        if (imageURL) {
          this.clientsService
            .uploadCapturedClientProfileImage(this.clientViewData.id, imageURL)
            .pipe(takeUntil(this.clientChanged))
            .subscribe(() => {
              this.reload();
            });
        }
      });
  }

  /**
   * Uploads the clients image.
   */
  private uploadProfileImage() {
    const uploadImageDialogRef = this.dialog.open(UploadImageDialogComponent, {
      width: '560px',
      maxWidth: 'calc(100vw - 24px)',
      maxHeight: 'calc(100vh - 24px)',
      data: { clientId: this.clientViewData.id, clientName: this.clientViewData.displayName },
    });
    uploadImageDialogRef
      .afterClosed()
      .pipe(takeUntil(this.clientChanged))
      .subscribe((result: { uploaded?: boolean }) => {
        if (result?.uploaded) {
          this.reload();
        }
      });
  }

  /**
   * Deletes the client image.
   */
  private deleteProfileImage() {
    const deleteClientImageDialogRef = this.dialog.open(DeleteDialogComponent, {
      data: { deleteContext: `the profile image of ${this.clientViewData.displayName}` },
    });
    deleteClientImageDialogRef
      .afterClosed()
      .pipe(takeUntil(this.clientChanged))
      .subscribe((response: any) => {
        if (response?.delete) {
          this.clientsService
            .deleteClientProfileImage(this.clientViewData.id)
            .pipe(takeUntil(this.clientChanged))
            .subscribe(() => {
              this.reload();
            });
        }
      });
  }
}
