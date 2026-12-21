import {
  Component,
  OnInit,
  OnDestroy,
  AfterViewInit,
  TemplateRef,
  ElementRef,
  ViewChild,
  ChangeDetectionStrategy,
} from '@angular/core';
import { UntypedFormGroup, UntypedFormBuilder, Validators, UntypedFormArray } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { MatDialog, MatDialogRef } from '@angular/material/dialog';
import { Subject, Subscription, merge } from 'rxjs';
import { finalize, takeUntil, timeout } from 'rxjs/operators';
import { AuthenticationService } from 'app/core/authentication/authentication.service';
import { AccountingService } from '../accounting.service';
import { SettingsService } from 'app/settings/settings.service';
import { PopoverService } from '../../configuration-wizard/popover/popover.service';
import { ConfigurationWizardService } from '../../configuration-wizard/configuration-wizard.service';
import { closureDate } from '../closing-entries/closure-date';
@Component({
  selector: 'mifosx-migrate-opening-balances',
  templateUrl: './migrate-opening-balances.component.html',
  styleUrls: ['./migrate-opening-balances.component.scss'],
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: false,
})
export class MigrateOpeningBalancesComponent implements OnInit, AfterViewInit, OnDestroy {
  openingBalancesForm: UntypedFormGroup;
  openingBalancesData: any;
  officeData: any[] = [];
  currencyData: any[] = [];
  maxDate = '';
  loading = false;
  pending = false;
  confirming = false;
  uncertain = false;
  error = '';
  notice = '';
  loadedOffice: number | null = null;
  loadedCurrency = '';
  query = '';
  page = 0;
  pageSize = 10;
  private destroyed = new Subject<void>();
  private lookup: Subscription;
  private formChanges: Subscription;
  private dialogRef: MatDialogRef<any>;
  private wizardTimer: number;
  @ViewChild('searchFormRef') searchFormRef: ElementRef<any>;
  @ViewChild('templateSearchFormRef') templateSearchFormRef: TemplateRef<any>;
  constructor(
    private fb: UntypedFormBuilder,
    private service: AccountingService,
    private settings: SettingsService,
    private route: ActivatedRoute,
    private router: Router,
    public configurationWizardService: ConfigurationWizardService,
    private popoverService: PopoverService,
    private auth: AuthenticationService,
    private dialog: MatDialog,
  ) {}
  get matchingIndices(): number[] {
    const query = this.query.trim().toLowerCase();
    return (this.openingBalancesData?.glAccounts || [])
      .map((a: any, i: number) => ({ a, i }))
      .filter(
        ({ a }: any) =>
          !query || [a.glAccountName, a.glAccountCode, a.glAccountType?.value].join(' ').toLowerCase().includes(query),
      )
      .map(({ i }: any) => i);
  }
  get visibleIndices(): number[] {
    return this.matchingIndices.slice(this.page * this.pageSize, (this.page + 1) * this.pageSize);
  }
  filterAccounts(query: string): void {
    this.query = query;
    this.page = 0;
  }
  changePageSize(value: any): void {
    if ([10, 25, 50, 100].includes(Number(value))) {
      this.pageSize = Number(value);
      this.page = 0;
    }
  }
  movePage(delta: number): void {
    const page = this.page + delta;
    if (!this.locked && Number.isInteger(page) && page >= 0 && page * this.pageSize < this.matchingIndices.length) {
      this.page = page;
    }
  }
  ngOnInit(): void {
    this.route.data.pipe(takeUntil(this.destroyed)).subscribe((data) => {
      this.lookup?.unsubscribe();
      this.formChanges?.unsubscribe();
      this.dialogRef?.close(false);
      this.officeData = data.offices || [];
      this.currencyData = data.currencies?.selectedCurrencyOptions || [];
      this.maxDate = closureDate(this.settings.businessDate);
      this.openingBalancesForm = this.fb.group({
        officeId: [null, Validators.required],
        currencyCode: ['', Validators.required],
        transactionDate: [this.maxDate, Validators.required],
        glAccountEntries: this.fb.array([]),
      });
      this.clearAccounts();
      this.formChanges = merge(
        this.openingBalancesForm.get('officeId').valueChanges,
        this.openingBalancesForm.get('currencyCode').valueChanges,
      )
        .pipe(takeUntil(this.destroyed))
        .subscribe(() => this.clearAccounts());
    });
  }
  get canSave(): boolean {
    const grants = this.auth.getCredentials()?.permissions || [];
    return grants.includes('ALL_FUNCTIONS') || grants.includes('DEFINEOPENINGBALANCE_JOURNALENTRY');
  }
  get locked(): boolean {
    return this.pending || this.confirming || this.uncertain || !!this.notice || !this.canSave;
  }
  get glAccountEntries(): UntypedFormArray {
    return this.openingBalancesForm.get('glAccountEntries') as UntypedFormArray;
  }
  get decimalPlaces(): number {
    const n = this.currencyData.find((c) => c.code === this.openingBalancesForm?.value.currencyCode)?.decimalPlaces;
    return Number.isInteger(n) && n >= 0 && n <= 9 ? n : 2;
  }
  get validSelection(): boolean {
    const v = this.openingBalancesForm?.value;
    return (
      !!v &&
      this.officeData.some((o) => o.id === v.officeId) &&
      this.currencyData.some((c) => c.code === v.currencyCode)
    );
  }
  get officeName(): string {
    return this.officeData.find((o) => o.id === this.loadedOffice)?.name || '';
  }
  clearAccounts(): void {
    this.query = '';
    this.page = 0;
    this.lookup?.unsubscribe();
    this.loading = false;
    this.glAccountEntries.clear();
    this.openingBalancesData = null;
    this.loadedOffice = null;
    this.loadedCurrency = '';
    this.error = '';
  }
  retrieveOpeningBalances(): void {
    if (this.locked || !this.validSelection) {
      return;
    }
    this.clearAccounts();
    const { officeId, currencyCode } = this.openingBalancesForm.value;
    this.loading = true;
    this.lookup = this.service
      .retrieveOpeningBalances(String(officeId), currencyCode)
      .pipe(
        timeout(30000),
        takeUntil(this.destroyed),
        finalize(() => (this.loading = false)),
      )
      .subscribe({
        next: (data: any) => {
          if (
            this.openingBalancesForm.value.officeId !== officeId ||
            this.openingBalancesForm.value.currencyCode !== currencyCode
          ) {
            return;
          }
          if (data?.officeId !== officeId || !data?.contraAccount?.id) {
            this.error = 'The opening-balance setup is incomplete. Check the office and contra-account mapping.';
            return;
          }
          const groups = [
            'assetAccountOpeningBalances',
            'liabityAccountOpeningBalances',
            'equityAccountOpeningBalances',
            'incomeAccountOpeningBalances',
            'expenseAccountOpeningBalances',
          ];
          const accounts: any[] = groups.reduce(
            (rows: any[], key: string) => rows.concat(Array.isArray(data[key]) ? data[key] : []),
            [],
          );
          if (
            accounts.some(
              (a) =>
                !Number.isSafeInteger(a.glAccountId) || a.glAccountId <= 0 || a.glAccountId === data.contraAccount.id,
            ) ||
            new Set(accounts.map((a) => a.glAccountId)).size !== accounts.length
          ) {
            this.error = 'The account list is inconsistent. Refresh the accounting setup before continuing.';
            return;
          }
          this.openingBalancesData = { ...data, glAccounts: accounts };
          this.loadedOffice = officeId;
          this.loadedCurrency = currencyCode;
          for (const account of accounts) {
            this.glAccountEntries.push(
              this.fb.group({
                glAccountId: account.glAccountId,
                debit: account.entryType?.id === 2 && account.amount > 0 ? String(account.amount) : '',
                credit: account.entryType?.id === 1 && account.amount > 0 ? String(account.amount) : '',
              }),
            );
          }
        },
        error: () => {
          this.error =
            'Could not retrieve opening balances. Check the office and opening-balance contra-account setup, then retry.';
        },
      });
  }
  units(value: any): number | null {
    const text = String(value ?? '').trim();
    if (!text) {
      return 0;
    }
    if (!/^\d+(?:\.\d+)?$/.test(text)) {
      return null;
    }
    const [whole, fraction = ''] = text.split('.');
    const trimmed = fraction.replace(/0+$/, '');
    if (trimmed.length > this.decimalPlaces) {
      return null;
    }
    const n = Number(whole + trimmed.padEnd(this.decimalPlaces, '0'));
    return Number.isSafeInteger(n) && n >= 0 ? n : null;
  }
  total(side: 'debit' | 'credit'): number | null {
    let sum = 0;
    for (const row of this.glAccountEntries.value) {
      const n = this.units(row[side]);
      if (n === null || !Number.isSafeInteger(sum + n)) {
        return null;
      }
      sum += n;
    }
    return sum;
  }
  totalLabel(side: 'debit' | 'credit'): string {
    const n = this.total(side);
    if (n === null) {
      return '—';
    }
    const text = String(n).padStart(this.decimalPlaces + 1, '0');
    const whole = this.decimalPlaces ? text.slice(0, -this.decimalPlaces) : text;
    const grouped = whole.replace(/\B(?=(\d{3})+(?!\d))/g, ',');
    return this.decimalPlaces ? grouped + '.' + text.slice(-this.decimalPlaces) : grouped;
  }
  get balanced(): boolean {
    const n = this.total('debit');
    return n !== null && n > 0 && n === this.total('credit');
  }
  rowInvalid(i: number): boolean {
    const row = this.glAccountEntries.at(i).value;
    const d = this.units(row.debit);
    const c = this.units(row.credit);
    return d === null || c === null || (d > 0 && c > 0);
  }
  get validDraft(): boolean {
    const v = this.openingBalancesForm?.value;
    const date = closureDate(v?.transactionDate);
    return (
      this.validSelection &&
      !this.openingBalancesForm.invalid &&
      !!this.openingBalancesData &&
      v.officeId === this.loadedOffice &&
      v.currencyCode === this.loadedCurrency &&
      !!date &&
      date >= '2000-01-01' &&
      !!this.maxDate &&
      date <= this.maxDate &&
      this.balanced &&
      this.glAccountEntries.controls.every(
        (row, i) =>
          !this.rowInvalid(i) && row.value.glAccountId === this.openingBalancesData.glAccounts[i]?.glAccountId,
      )
    );
  }
  submit(template: TemplateRef<any>): void {
    if (this.locked || this.loading) {
      return;
    }
    this.openingBalancesForm.markAllAsTouched();
    this.error = '';
    if (!this.validDraft) {
      this.error =
        'Review the date and account amounts. Enter one side per account and equal positive debit and credit totals.';
      return;
    }
    const v = this.openingBalancesForm.value;
    const payload: any = {
      officeId: this.loadedOffice,
      currencyCode: this.loadedCurrency,
      transactionDate: closureDate(v.transactionDate),
      dateFormat: 'yyyy-MM-dd',
      locale: this.settings.language.code,
    };
    for (const [side, key] of [
      ['debit', 'debits'],
      ['credit', 'credits'],
    ]) {
      payload[key] = v.glAccountEntries
        .filter((row: any) => this.units(row[side]) > 0)
        .map((row: any) => ({ glAccountId: row.glAccountId, amount: Number(String(row[side]).trim()) }));
    }
    this.confirming = true;
    this.dialogRef = this.dialog.open(template, {
      width: '600px',
      maxWidth: 'calc(100vw - 32px)',
      maxHeight: '90vh',
      ariaLabel: 'Review opening balances',
      autoFocus: 'first-tabbable',
    });
    this.dialogRef
      .afterClosed()
      .pipe(takeUntil(this.destroyed))
      .subscribe((confirmed) => {
        this.confirming = false;
        if (
          confirmed !== true ||
          this.locked ||
          !this.validDraft ||
          JSON.stringify(v) !== JSON.stringify(this.openingBalancesForm.value)
        ) {
          return;
        }
        this.pending = true;
        this.service
          .defineOpeningBalances(payload)
          .pipe(
            timeout(30000),
            takeUntil(this.destroyed),
            finalize(() => (this.pending = false)),
          )
          .subscribe({
            next: (result: any) => {
              this.notice = result?.transactionId
                ? 'Opening balances saved.'
                : 'Request received for processing or approval. No posting has been confirmed.';
              if (result?.transactionId) {
                this.router.navigate(['/accounting/journal-entries/transactions/view', result.transactionId]);
              }
            },
            error: (error: any) => {
              this.uncertain = ![400, 401, 403, 404, 409, 422].includes(error?.status);
              this.error = this.uncertain
                ? 'The outcome is unconfirmed. Review journal entries before another request. Your amounts are retained.'
                : 'The request was rejected. Check the accounting period, setup and access. Your amounts are retained.';
            },
          });
      });
  }
  closeReview(confirmed: boolean): void {
    this.dialogRef?.close(confirmed);
  }
  cancel(): void {
    if (!this.pending && !this.confirming) {
      this.router.navigate(['/accounting']);
    }
  }
  ngAfterViewInit(): void {
    if (this.configurationWizardService.showMigrateOpeningBalances) {
      this.wizardTimer = window.setTimeout(
        () =>
          this.popoverService.open(this.templateSearchFormRef, this.searchFormRef.nativeElement, 'bottom', true, {}),
        200,
      );
    }
  }
  nextStep(): void {
    this.configurationWizardService.showMigrateOpeningBalances = false;
    this.configurationWizardService.showClosingEntries = true;
    this.router.navigate(['/accounting']);
  }
  previousStep(): void {
    this.router.navigate(['/accounting']);
  }
  ngOnDestroy(): void {
    this.destroyed.next();
    this.destroyed.complete();
    this.lookup?.unsubscribe();
    this.dialogRef?.close(false);
    window.clearTimeout(this.wizardTimer);
  }
}
