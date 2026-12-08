import { Directive, OnDestroy, OnInit, TemplateRef } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { MatDialog } from '@angular/material/dialog';
import { Subject } from 'rxjs';
import { finalize, takeUntil, timeout } from 'rxjs/operators';
import { AuthenticationService } from 'app/core/authentication/authentication.service';
import { OrganizationService } from '../../organization.service';
interface CashierDraft {
  staffId: number | null;
  description: string;
  startDate: string;
  endDate: string;
  isFullDay: boolean;
  startTime: string;
  endTime: string;
}
@Directive()
export abstract class CashierWorkspaceDirective implements OnInit, OnDestroy {
  mode: 'directory' | 'create' | 'edit' | 'view' = 'directory';
  tellerId: number;
  id: number;
  officeName = '';
  tellerName = '';
  staffName = '';
  options: any[] = [];
  rows: any[] = [];
  text = '';
  page = 0;
  pageSize = 10;
  descending = false;
  loaded = false;
  loading = false;
  saving = false;
  reviewing = false;
  uncertain = false;
  error = '';
  notice = '';
  review: any;
  draft: CashierDraft = {
    staffId: null,
    description: '',
    startDate: '',
    endDate: '',
    isFullDay: true,
    startTime: '',
    endTime: '',
  };
  private saved: CashierDraft;
  private destroyed = new Subject<void>();
  constructor(
    protected route: ActivatedRoute,
    protected service: OrganizationService,
    protected router: Router,
    protected dialog: MatDialog,
    protected auth: AuthenticationService,
  ) {}
  get title(): string {
    return this.mode === 'directory'
      ? 'Cashier assignments'
      : this.mode === 'create'
      ? 'Assign a cashier'
      : this.mode === 'edit'
      ? 'Edit cashier assignment'
      : this.staffName || 'Cashier assignment';
  }
  has(permission: string): boolean {
    const p = this.auth.getCredentials()?.permissions || [];
    return p.includes('ALL_FUNCTIONS') || p.includes(permission);
  }
  get canRead(): boolean {
    return !!this.auth.getCredentials();
  }
  get canCreate(): boolean {
    return this.has('ALLOCATECASHIER_TELLER');
  }
  get canEdit(): boolean {
    return this.has('UPDATECASHIERALLOCATION_TELLER');
  }
  get canDelete(): boolean {
    return this.has('DELETECASHIERALLOCATION_TELLER');
  }
  get canSave(): boolean {
    return this.mode === 'create' ? this.canCreate : this.mode === 'edit' && this.canEdit;
  }
  get locked(): boolean {
    return this.loading || this.saving || this.reviewing || this.uncertain || !!this.notice;
  }
  get directoryLink(): any[] {
    return ['/organization/tellers', this.tellerId, 'cashiers'];
  }
  ngOnInit(): void {
    this.route.data.pipe(takeUntil(this.destroyed)).subscribe((data) => this.accept(data));
  }
  private positive(id: any): boolean {
    return Number.isSafeInteger(id) && id > 0;
  }
  isoDate(value: any): string {
    if (Array.isArray(value) && value.length === 3) {
      return value.map((v, i) => String(v).padStart(i ? 2 : 4, '0')).join('-');
    }
    return typeof value === 'string' ? value.slice(0, 10) : '';
  }
  clock(value: any): string {
    if (typeof value !== 'string' || !/^\d{1,2}:\d{1,2}$/.test(value)) {
      return '';
    }
    return value
      .split(':')
      .map((x) => x.padStart(2, '0'))
      .join(':');
  }
  accept(data: any): void {
    this.loaded = false;
    const source =
      this.mode === 'directory' ? data?.cashiersData : this.mode === 'create' ? data?.cashierTemplate : data?.cashier;
    const path = this.router.url.match(/\/tellers\/(\d+)\/cashiers(?:\/(\d+))?/);
    if (
      !source ||
      !this.positive(source.tellerId) ||
      (path && Number(path[1]) !== source.tellerId) ||
      ((this.mode === 'view' || this.mode === 'edit') &&
        (!this.positive(source.id) || (path?.[2] && Number(path[2]) !== source.id)))
    ) {
      this.error = 'Cashier information could not be read. Return to the teller and reopen the assignment.';
      return;
    }
    this.tellerId = source.tellerId;
    this.id = source.id;
    this.officeName =
      source.officeName ||
      (data?.cashierTemplate?.tellerId === source.tellerId ? data.cashierTemplate.officeName : '') ||
      '';
    this.tellerName = source.tellerName || '';
    this.staffName = source.staffName || '';
    if (this.mode === 'directory') {
      if (
        !Array.isArray(source.cashiers) ||
        source.cashiers.some((x: any) => !x || !this.positive(x.id) || x.tellerId !== this.tellerId)
      ) {
        this.error = 'Cashier assignments could not be read. Reload the directory.';
        return;
      }
      this.rows = source.cashiers.map((x: any) => ({ ...x }));
      this.page = 0;
    } else {
      if (this.mode !== 'view') {
        const template = data?.cashierTemplate;
        if (
          !template ||
          template.tellerId !== this.tellerId ||
          !Array.isArray(template.staffOptions) ||
          template.staffOptions.some((x: any) => !x || !this.positive(x.id))
        ) {
          this.error = 'Cashier options could not be read. Reload before editing.';
          return;
        }
        this.options = template.staffOptions.map((x: any) => ({ ...x }));
      }
      if (this.mode !== 'create') {
        if (!this.positive(source.staffId) || typeof source.isFullDay !== 'boolean') {
          this.error = 'Assignment details are incomplete. Reload before editing.';
          return;
        }
        this.draft = {
          staffId: source.staffId,
          description: source.description || '',
          startDate: this.isoDate(source.startDate),
          endDate: this.isoDate(source.endDate),
          isFullDay: source.isFullDay,
          startTime: this.clock(source.startTime),
          endTime: this.clock(source.endTime),
        };
      }
      this.saved = { ...this.draft };
    }
    this.loaded = true;
    this.error = '';
  }
  private validDate(value: string): boolean {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) {
      return false;
    }
    const d = new Date(value + 'T00:00:00Z');
    return !Number.isNaN(d.getTime()) && d.toISOString().slice(0, 10) === value;
  }
  private validTime(value: string): boolean {
    return /^([01]\d|2[0-3]):[0-5]\d$/.test(value);
  }
  get valid(): boolean {
    return (
      this.loaded &&
      this.canRead &&
      this.canSave &&
      this.positive(this.draft.staffId) &&
      (this.mode === 'edit'
        ? this.draft.staffId === this.saved?.staffId
        : this.options.some((x) => x.id === this.draft.staffId)) &&
      this.draft.description.length <= 100 &&
      this.validDate(this.draft.startDate) &&
      this.validDate(this.draft.endDate) &&
      this.draft.startDate <= this.draft.endDate &&
      typeof this.draft.isFullDay === 'boolean' &&
      (this.draft.isFullDay ||
        (this.validTime(this.draft.startTime) &&
          this.validTime(this.draft.endTime) &&
          this.draft.startTime < this.draft.endTime))
    );
  }
  get chosenStaff(): string {
    return this.options.find((x) => x.id === this.draft.staffId)?.displayName || this.staffName || 'No staff selected';
  }
  get dirty(): boolean {
    return this.mode === 'create' || JSON.stringify(this.draft) !== JSON.stringify(this.saved);
  }
  get filtered(): any[] {
    const q = this.text.trim().toLowerCase();
    return this.rows
      .filter((x) =>
        [x.staffName, x.description, x.id].some((v) =>
          String(v ?? '')
            .toLowerCase()
            .includes(q),
        ),
      )
      .sort(
        (a, b) =>
          (String(a.staffName || '').localeCompare(String(b.staffName || '')) || a.id - b.id) *
          (this.descending ? -1 : 1),
      );
  }
  get visibleRows(): any[] {
    return this.filtered.slice(this.page * this.pageSize, (this.page + 1) * this.pageSize);
  }
  get totalPages(): number {
    return Math.max(1, Math.ceil(this.filtered.length / this.pageSize));
  }
  changePage(page: number): void {
    if (Number.isSafeInteger(page) && page >= 0 && page < this.totalPages) {
      this.page = page;
    }
  }
  sort(): void {
    this.descending = !this.descending;
    this.page = 0;
  }
  discard(): void {
    if (!this.locked) {
      this.draft = { ...this.saved };
      this.error = '';
    }
  }
  payload(): any {
    const d = this.draft;
    const p: any = {
      staffId: d.staffId,
      description: d.description.trim(),
      startDate: d.startDate,
      endDate: d.endDate,
      isFullDay: d.isFullDay,
      dateFormat: 'yyyy-MM-dd',
      locale: 'en',
    };
    if (!d.isFullDay) {
      const [h, m] = d.startTime.split(':').map(Number);
      const [eh, em] = d.endTime.split(':').map(Number);
      Object.assign(p, { hourStartTime: h, minStartTime: m, hourEndTime: eh, minEndTime: em });
    }
    return p;
  }
  reviewSave(template: TemplateRef<any>): void {
    if (!this.valid || !this.dirty || this.locked) {
      return;
    }
    const payload = this.payload();
    const identity = [this.tellerId, this.id];
    const fingerprint = JSON.stringify(payload);
    this.review = { ...this.draft, staffName: this.chosenStaff };
    this.reviewing = true;
    this.dialog
      .open(template, { width: '640px', maxWidth: '94vw', ariaLabel: 'Review cashier assignment' })
      .afterClosed()
      .pipe(
        takeUntil(this.destroyed),
        finalize(() => (this.reviewing = false)),
      )
      .subscribe((confirmed) => {
        if (confirmed !== true) {
          return;
        }
        if (
          !this.valid ||
          fingerprint !== JSON.stringify(this.payload()) ||
          identity[0] !== this.tellerId ||
          identity[1] !== this.id
        ) {
          this.error = 'The assignment or your access changed. Review it again.';
          return;
        }
        this.saving = true;
        this.error = '';
        const request =
          this.mode === 'create'
            ? this.service.createCashier(String(identity[0]), payload)
            : this.service.updateCashier(String(identity[0]), String(identity[1]), payload);
        request
          .pipe(
            timeout(30000),
            takeUntil(this.destroyed),
            finalize(() => (this.saving = false)),
          )
          .subscribe({
            next: (result) => {
              if (result?.commandId && !result?.subResourceId) {
                this.notice =
                  'Assignment request received. Check maker-checker approvals before submitting another request.';
                return;
              }
              if (this.mode === 'create' && this.positive(result?.resourceId) && !result?.subResourceId) {
                this.verifyCreatedAssignment(identity[0], payload);
                return;
              }
              if (
                !this.positive(result?.subResourceId) ||
                result.resourceId !== identity[0] ||
                (this.mode === 'edit' && result.subResourceId !== identity[1])
              ) {
                this.uncertain = true;
                this.error =
                  'The save outcome could not be confirmed. Check the assignment directory and approvals before retrying.';
                return;
              }
              this.notice = 'Assignment saved.';
              this.router.navigate([...this.directoryLink, result.subResourceId]);
            },
            error: (err) => this.writeError(err, 'save'),
          });
      });
  }
  remove(template: TemplateRef<any>): void {
    if (this.mode !== 'view' || !this.loaded || !this.canRead || !this.canDelete || this.locked) {
      return;
    }
    const identity = [this.tellerId, this.id];
    this.reviewing = true;
    this.dialog
      .open(template, { width: '580px', maxWidth: '94vw', ariaLabel: 'Remove cashier assignment' })
      .afterClosed()
      .pipe(
        takeUntil(this.destroyed),
        finalize(() => (this.reviewing = false)),
      )
      .subscribe((confirmed) => {
        if (confirmed !== true) {
          return;
        }
        if (!this.canRead || !this.canDelete || identity[0] !== this.tellerId || identity[1] !== this.id) {
          this.error = 'The assignment or your access changed. Reopen it before removing.';
          return;
        }
        this.saving = true;
        this.error = '';
        this.service
          .deleteCashier(String(identity[0]), String(identity[1]))
          .pipe(
            timeout(30000),
            takeUntil(this.destroyed),
            finalize(() => (this.saving = false)),
          )
          .subscribe({
            next: (result) => {
              if (result?.commandId && !result?.resourceId) {
                this.notice = 'Removal request received. Check maker-checker approvals.';
                return;
              }
              if (result?.resourceId !== identity[1]) {
                this.uncertain = true;
                this.error =
                  'The removal outcome could not be confirmed. Check the directory and approvals before retrying.';
                return;
              }
              this.notice = 'Assignment removed.';
              this.router.navigate(this.directoryLink);
            },
            error: (err) => this.writeError(err, 'removal'),
          });
      });
  }
  private writeError(err: any, action: string): void {
    this.uncertain = ![400, 401, 403, 404, 409, 422].includes(err?.status);
    this.error = this.uncertain
      ? `The ${action} outcome is uncertain. Check the directory and approvals before retrying.`
      : `The ${action} was rejected. Check the assignment dates, staff and your access.`;
  }
  private verifyCreatedAssignment(tellerId: number, payload: any): void {
    this.uncertain = true;
    this.service
      .getCashiers(String(tellerId))
      .pipe(timeout(30000), takeUntil(this.destroyed))
      .subscribe({
        next: (directory) => {
          const matches =
            directory?.tellerId === tellerId && Array.isArray(directory.cashiers)
              ? directory.cashiers.filter(
                  (x: any) =>
                    x &&
                    this.positive(x.id) &&
                    x.tellerId === tellerId &&
                    x.staffId === payload.staffId &&
                    (x.description || '') === payload.description &&
                    this.isoDate(x.startDate) === payload.startDate &&
                    this.isoDate(x.endDate) === payload.endDate &&
                    x.isFullDay === payload.isFullDay &&
                    (payload.isFullDay ||
                      (this.clock(x.startTime) === this.clock(payload.hourStartTime + ':' + payload.minStartTime) &&
                        this.clock(x.endTime) === this.clock(payload.hourEndTime + ':' + payload.minEndTime))),
                )
              : [];
          if (matches.length !== 1 || !this.canRead || this.tellerId !== tellerId) {
            this.error =
              'The saved assignment could not be verified. Check the directory and approvals before retrying.';
            return;
          }
          this.notice = 'Assignment saved and verified.';
          this.router.navigate(['/organization/tellers', tellerId, 'cashiers', matches[0].id]);
        },
        error: () =>
          (this.error =
            'The saved assignment could not be verified. Check the directory and approvals before retrying.'),
      });
  }
  ngOnDestroy(): void {
    this.destroyed.next();
    this.destroyed.complete();
  }
}
