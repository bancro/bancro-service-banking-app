import { Component, OnDestroy, OnInit, TemplateRef, ChangeDetectionStrategy } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { MatDialog } from '@angular/material/dialog';
import { Subject } from 'rxjs';
import { finalize, takeUntil, timeout } from 'rxjs/operators';
import { AuthenticationService } from 'app/core/authentication/authentication.service';
import { OrganizationService } from '../organization.service';

@Component({
  selector: 'mifosx-standing-instructions-history',
  templateUrl: './standing-instructions-history.component.html',
  styleUrls: ['./standing-instructions-history.component.scss'],
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: false,
})
export class StandingInstructionsHistoryComponent implements OnInit, OnDestroy {
  transferTypes: any[] = [];
  accountTypes: any[] = [];
  loaded = false;
  loading = false;
  searching = false;
  searched = false;
  clientName = '';
  clientId: number | null = null;
  transferType: number | null = null;
  accountType: number | null = null;
  accountId: number | null = null;
  fromDate = '';
  toDate = '';
  rows: any[] = [];
  total = 0;
  page = 0;
  pageSize = 10;
  error = '';
  selected: any;
  private scope = '';
  private destroyed = new Subject<void>();
  constructor(
    private route: ActivatedRoute,
    private service: OrganizationService,
    private auth: AuthenticationService,
    private dialog: MatDialog,
  ) {}
  get canRead(): boolean {
    const p = this.auth.getCredentials()?.permissions || [];
    return p.includes('ALL_FUNCTIONS') || p.includes('READ_STANDINGINSTRUCTION');
  }
  ngOnInit(): void {
    this.route.data
      .pipe(takeUntil(this.destroyed))
      .subscribe((data) => this.acceptTemplate(data.standingInstructionsTemplate));
  }
  acceptTemplate(data: any): void {
    this.loaded = false;
    if (
      !data ||
      !Array.isArray(data.transferTypeOptions) ||
      !Array.isArray(data.fromAccountTypeOptions) ||
      [...data.transferTypeOptions, ...data.fromAccountTypeOptions].some(
        (x) => !Number.isSafeInteger(x.id) || typeof x.value !== 'string',
      )
    ) {
      this.error = 'History options could not be read. Reload options before searching.';
      return;
    }
    this.transferTypes = data.transferTypeOptions.map((x: any) => ({ ...x }));
    this.accountTypes = data.fromAccountTypeOptions
      .filter((x: any) => [1, 2].includes(x.id))
      .map((x: any) => ({ ...x }));
    this.loaded = true;
  }
  reloadOptions(): void {
    if (this.loading || this.searching || !this.canRead) {
      return;
    }
    this.loading = true;
    this.error = '';
    this.service
      .getStandingInstructionTemplate()
      .pipe(
        timeout(30000),
        takeUntil(this.destroyed),
        finalize(() => (this.loading = false)),
      )
      .subscribe({
        next: (data) => this.acceptTemplate(data),
        error: () => (this.error = 'History options are unavailable. Try again.'),
      });
  }
  accountTypeChanged(): void {
    this.accountId = null;
  }
  private idValid(value: any): boolean {
    return value === null || (Number.isSafeInteger(value) && value > 0);
  }
  private dateValid(value: string): boolean {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) {
      return false;
    }
    const d = new Date(value + 'T00:00:00Z');
    return !Number.isNaN(d.getTime()) && d.toISOString().slice(0, 10) === value;
  }
  get valid(): boolean {
    return (
      this.loaded &&
      this.canRead &&
      this.idValid(this.clientId) &&
      this.idValid(this.accountId) &&
      this.clientName.trim().length <= 200 &&
      (this.transferType === null || this.transferTypes.some((x) => x.id === this.transferType)) &&
      (this.accountType === null || this.accountTypes.some((x) => x.id === this.accountType)) &&
      (!this.accountId || !!this.accountType) &&
      (!this.fromDate || this.dateValid(this.fromDate)) &&
      (!this.toDate || (this.dateValid(this.toDate) && this.toDate < '9999-12-31')) &&
      (!this.fromDate || !this.toDate || this.fromDate <= this.toDate)
    );
  }
  filters(): any {
    const p: any = { locale: 'en', dateFormat: 'yyyy-MM-dd' };
    if (this.clientId) {
      p.clientId = this.clientId;
    } else if (this.clientName.trim()) {
      p.clientName = this.clientName.trim();
    }
    if (this.transferType) {
      p.transferType = this.transferType;
    }
    if (this.accountType && this.accountId) {
      p.fromAccountType = this.accountType;
      p.fromAccountId = this.accountId;
    }
    if (this.fromDate) {
      p.fromDate = this.fromDate;
    }
    if (this.toDate && this.dateValid(this.toDate) && this.toDate < '9999-12-31') {
      const d = new Date(this.toDate + 'T00:00:00Z');
      d.setUTCDate(d.getUTCDate() + 1);
      p.toDate = d.toISOString().slice(0, 10);
    }
    return p;
  }
  get stale(): boolean {
    return this.searched && this.scope !== JSON.stringify(this.filters());
  }
  get totalPages(): number {
    return Math.max(1, Math.ceil(this.total / this.pageSize));
  }
  get firstRow(): number {
    return this.rows.length ? this.page * this.pageSize + 1 : 0;
  }
  get lastRow(): number {
    return this.rows.length ? this.page * this.pageSize + this.rows.length : 0;
  }
  search(): void {
    this.loadPage(0);
  }
  loadPage(page: number): void {
    if (
      !this.valid ||
      this.loading ||
      this.searching ||
      !Number.isSafeInteger(page) ||
      page < 0 ||
      (page > 0 && (!this.searched || this.stale || page >= this.totalPages))
    ) {
      return;
    }
    const filters = this.filters();
    const size = this.pageSize;
    if (![10, 25, 50].includes(size)) {
      return;
    }
    this.searching = true;
    this.error = '';
    this.rows = [];
    this.searched = false;
    this.selected = null;
    this.service
      .getStandingInstructions({
        ...filters,
        limit: size,
        offset: page * size,
        orderBy: 'executionTime',
        sortOrder: 'DESC',
      })
      .pipe(
        timeout(30000),
        takeUntil(this.destroyed),
        finalize(() => (this.searching = false)),
      )
      .subscribe({
        next: (result) => {
          if (!this.canRead) {
            this.total = 0;
            return;
          }
          if (
            !result ||
            !Array.isArray(result.pageItems) ||
            !Number.isSafeInteger(result.totalFilteredRecords) ||
            result.totalFilteredRecords < 0 ||
            result.pageItems.length > size ||
            result.pageItems.some((x: any) => !Number.isSafeInteger(x.id) || typeof x.status !== 'string')
          ) {
            this.error = 'History results could not be read. Run the search again.';
            this.total = 0;
            return;
          }
          this.rows = result.pageItems;
          this.total = result.totalFilteredRecords;
          this.page = page;
          this.scope = JSON.stringify(filters);
          this.searched = true;
        },
        error: () => {
          this.total = 0;
          this.error = 'Standing-instruction history could not be loaded. Try again.';
        },
      });
  }
  pageSizeChanged(): void {
    if (this.searched && !this.stale && !this.searching) {
      this.loadPage(0);
    }
  }
  reset(): void {
    if (this.searching || this.loading) {
      return;
    }
    this.clientName = '';
    this.clientId = null;
    this.transferType = null;
    this.accountType = null;
    this.accountId = null;
    this.fromDate = '';
    this.toDate = '';
    this.rows = [];
    this.total = 0;
    this.page = 0;
    this.searched = false;
    this.error = '';
    this.selected = null;
  }
  showDetails(row: any, template: TemplateRef<any>): void {
    if (!this.canRead || this.searching || !this.rows.includes(row)) {
      return;
    }
    this.selected = row;
    this.dialog.open(template, {
      width: '680px',
      maxWidth: '94vw',
      ariaLabel: 'Standing-instruction execution details',
      autoFocus: true,
    });
  }
  ngOnDestroy(): void {
    this.destroyed.next();
    this.destroyed.complete();
  }
}
