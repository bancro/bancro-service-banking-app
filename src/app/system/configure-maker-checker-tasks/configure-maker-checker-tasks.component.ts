import {
  Component,
  OnDestroy,
  TemplateRef,
  ElementRef,
  ViewChild,
  AfterViewInit,
  ChangeDetectionStrategy,
} from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { MatDialog, MatDialogRef } from '@angular/material/dialog';
import { Subject, Subscription } from 'rxjs';
import { finalize, takeUntil, timeout } from 'rxjs/operators';
import { AuthenticationService } from 'app/core/authentication/authentication.service';
import { PopoverService } from '../../configuration-wizard/popover/popover.service';
import { ConfigurationWizardService } from '../../configuration-wizard/configuration-wizard.service';
import { SystemService } from '../system.service';

interface TaskPermission {
  code: string;
  grouping: string;
  selected: boolean;
  saved: boolean;
}

@Component({
  selector: 'mifosx-configure-maker-checker-tasks',
  templateUrl: './configure-maker-checker-tasks.component.html',
  styleUrls: ['./configure-maker-checker-tasks.component.scss'],
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: false,
})
export class ConfigureMakerCheckerTasksComponent implements AfterViewInit, OnDestroy {
  tasks: TaskPermission[] = [];
  groupings: string[] = [];
  selectedItem = '';
  search = '';
  page = 0;
  readonly pageSize = 20;
  editing = false;
  pending = false;
  loading = false;
  error = '';
  notice = '';
  reviewChanges: TaskPermission[] = [];
  private destroyed = new Subject<void>();
  private request: Subscription;
  private activeDialog: MatDialogRef<any>;
  private disposed = false;
  private timers: ReturnType<typeof setTimeout>[] = [];
  @ViewChild('buttonEdit') buttonEdit: ElementRef<any>;
  @ViewChild('templateButtonEdit') templateButtonEdit: TemplateRef<any>;
  @ViewChild('mcTable') mcTable: ElementRef<any>;
  @ViewChild('templateMcTable') templateMcTable: TemplateRef<any>;
  @ViewChild('reviewDialog') reviewDialog: TemplateRef<any>;

  constructor(
    private route: ActivatedRoute,
    private systemService: SystemService,
    private router: Router,
    public configurationWizardService: ConfigurationWizardService,
    private popoverService: PopoverService,
    private auth: AuthenticationService,
    private dialog: MatDialog,
  ) {
    route.data.pipe(takeUntil(this.destroyed)).subscribe((data) => {
      this.request?.unsubscribe();
      this.activeDialog?.close();
      this.pending = false;
      this.loading = false;
      this.notice = '';
      this.install(data.permissions);
    });
  }
  get canEdit(): boolean {
    const permissions = this.auth.getCredentials()?.permissions || [];
    return permissions.includes('ALL_FUNCTIONS') || permissions.includes('UPDATE_PERMISSION');
  }
  private install(data: any): void {
    this.editing = false;
    this.error = '';
    if (!Array.isArray(data)) {
      this.tasks = [];
      this.groupings = [];
      this.selectedItem = '';
      this.error = 'Task configuration could not be loaded. Refresh to try again.';
      return;
    }
    const codes = new Set<string>();
    this.tasks = data
      .filter(
        (item) =>
          item &&
          typeof item.code === 'string' &&
          typeof item.selected === 'boolean' &&
          !codes.has(item.code) &&
          codes.add(item.code),
      )
      .map((item) => ({
        code: item.code,
        grouping: item.grouping || 'other',
        selected: item.selected,
        saved: item.selected,
      }));
    this.groupings = Array.from(new Set(this.tasks.map((item) => item.grouping)));
    if (!this.groupings.includes(this.selectedItem)) {
      this.selectedItem = this.groupings.includes('portfolio') ? 'portfolio' : this.groupings[0] || '';
    }
    this.page = 0;
  }
  get changes(): TaskPermission[] {
    return this.tasks.filter((task) => task.selected !== task.saved);
  }
  get filtered(): TaskPermission[] {
    const query = this.search.trim().toLowerCase();
    return this.tasks.filter(
      (task) =>
        (!this.selectedItem || task.grouping === this.selectedItem) &&
        (!query || (task.code + ' ' + this.permissionName(task.code)).toLowerCase().includes(query)),
    );
  }
  get visible(): TaskPermission[] {
    return this.filtered.slice(this.page * this.pageSize, (this.page + 1) * this.pageSize);
  }
  get lastVisible(): number {
    return Math.min((this.page + 1) * this.pageSize, this.filtered.length);
  }
  showPermissions(grouping: string): void {
    this.selectedItem = grouping;
    this.page = 0;
  }
  changePage(direction: number): void {
    const next = this.page + direction;
    if (next >= 0 && next * this.pageSize < this.filtered.length) {
      this.page = next;
    }
  }
  formatName(value: string): string {
    return (value || 'All categories')
      .replace(/^portfolio_/, '')
      .replace(/_/g, ' ')
      .replace(/\b\w/g, (letter) => letter.toUpperCase());
  }
  permissionName(value: string): string {
    return this.formatName((value || '').toLowerCase());
  }
  editTask(): void {
    if (!this.canEdit || this.pending || this.loading || !this.tasks.length) {
      return;
    }
    this.editing = true;
    this.error = '';
    this.notice = '';
  }
  toggle(task: TaskPermission, selected: boolean): void {
    if (this.canEdit && this.editing && !this.pending && this.tasks.includes(task)) {
      task.selected = selected;
    }
  }
  cancel(): void {
    if (this.pending) {
      return;
    }
    this.tasks.forEach((task) => (task.selected = task.saved));
    this.editing = false;
    this.error = '';
    this.notice = 'Unsaved changes discarded.';
  }
  refresh(): void {
    if (this.loading || this.pending || this.editing) {
      return;
    }
    this.loading = true;
    this.error = '';
    this.request = this.systemService
      .getMakerCheckerPermissions()
      .pipe(
        timeout(15000),
        takeUntil(this.destroyed),
        finalize(() => (this.loading = false)),
      )
      .subscribe({
        next: (data) => this.install(data),
        error: () => {
          this.tasks = [];
          this.groupings = [];
          this.error = 'Task configuration could not be loaded. Refresh to try again.';
        },
      });
  }
  submit(): void {
    if (!this.canEdit || !this.editing || this.pending || this.loading || !this.changes.length) {
      return;
    }
    this.reviewChanges = this.changes.map((task) => ({ ...task }));
    const permissions: Record<string, boolean> = Object.create(null);
    this.reviewChanges.forEach((task) => (permissions[task.code] = task.selected));
    this.pending = true;
    this.activeDialog = this.dialog.open(this.reviewDialog, {
      width: '620px',
      maxWidth: '95vw',
      maxHeight: '90vh',
      autoFocus: false,
      panelClass: 'bancro-dialog-panel',
    });
    this.activeDialog
      .afterClosed()
      .pipe(takeUntil(this.destroyed))
      .subscribe((confirmed) => {
        this.activeDialog = null;
        if (confirmed !== true || !this.canEdit) {
          this.pending = false;
          return;
        }
        this.error = '';
        this.request = this.systemService
          .updateMakerCheckerPermission({ permissions })
          .pipe(timeout(30000), takeUntil(this.destroyed))
          .subscribe({
            next: () => {
              this.pending = false;
              this.editing = false;
              this.notice =
                'Request submitted. The list shows saved server settings; changes awaiting approval may not appear yet.';
              this.refresh();
            },
            error: () => {
              this.pending = false;
              this.error =
                'The update could not be confirmed. Your edits are retained. Cancel and refresh to check saved settings before retrying.';
            },
          });
      });
  }
  showPopover(
    template: TemplateRef<any>,
    target: HTMLElement | ElementRef<any>,
    position: string,
    backdrop: boolean,
  ): void {
    this.timers.push(
      setTimeout(() => {
        if (!this.disposed && target) {
          this.popoverService.open(template, target, position, backdrop, {});
        }
      }, 200),
    );
  }
  ngAfterViewInit(): void {
    if (this.configurationWizardService.showMakerCheckerTablePage) {
      this.showPopover(this.templateButtonEdit, this.buttonEdit, 'bottom', true);
    }
    if (this.configurationWizardService.showMakerCheckerTableList) {
      this.showPopover(this.templateMcTable, this.mcTable, 'top', true);
    }
  }
  ngOnDestroy(): void {
    this.disposed = true;
    this.timers.forEach((timer) => clearTimeout(timer));
    this.destroyed.next();
    this.destroyed.complete();
    this.activeDialog?.close();
  }
  /**
   * Next Step (Global Configurations System Page) Configuration Wizard.
   */
  nextStep() {
    this.configurationWizardService.showMakerCheckerTablePage = false;
    this.configurationWizardService.showMakerCheckerTableList = false;
    this.configurationWizardService.showConfigurations = true;
    this.router.navigate(['/system']);
  }

  /**
   * Previous Step (Maker Checker Tasks System Page) Configuration Wizard.
   */
  previousStep() {
    this.configurationWizardService.showMakerCheckerTablePage = false;
    this.configurationWizardService.showMakerCheckerTableList = false;
    this.configurationWizardService.showMakerCheckerTable = true;
    this.router.navigate(['/system']);
  }
}
