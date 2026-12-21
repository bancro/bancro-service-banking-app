import {
  Component,
  ChangeDetectorRef,
  Input,
  Output,
  EventEmitter,
  OnDestroy,
  forwardRef,
  ViewChild,
  ElementRef,
  ChangeDetectionStrategy,
} from '@angular/core';
import { ControlValueAccessor, NG_VALUE_ACCESSOR } from '@angular/forms';
import { Subscription, timer } from 'rxjs';
import { switchMap } from 'rxjs/operators';
import { AccountLookupService, LookupAccount } from './account-lookup.service';

let nextLookupId = 0;
@Component({
  selector: 'mifosx-account-lookup',
  templateUrl: './account-lookup.component.html',
  styleUrls: ['./account-lookup.component.scss'],
  providers: [{ provide: NG_VALUE_ACCESSOR, useExisting: forwardRef(() => AccountLookupComponent), multi: true }],
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: false,
})
export class AccountLookupComponent implements ControlValueAccessor, OnDestroy {
  @Input() label = 'Customer account';
  @Input() optional = false;
  @Input() referenceOnly = false;
  @Input() teller = false;
  @Input() valueKey: 'id' | 'accountNo' = 'id';
  @Input() locked = false;
  @Input() set refreshedAccount(account: LookupAccount) {
    if (account && this.selected?.id === account.id) {
      this.selected = account;
    }
  }
  @Output() accountSelected = new EventEmitter<LookupAccount>();
  @ViewChild('searchInput') searchInput: ElementRef<HTMLInputElement>;
  readonly inputId = `account-lookup-${++nextLookupId}`;
  query = '';
  selected: LookupAccount;
  results: LookupAccount[] = [];
  total = 0;
  offset = 0;
  loading = false;
  searched = false;
  disabled = false;
  error = '';
  private request: Subscription;
  private changed: (value: number | string) => void = () => {};
  touched: () => void = () => {};

  constructor(
    private service: AccountLookupService,
    private changeDetector: ChangeDetectorRef,
  ) {}

  search(value: string, offset: number = 0, delay: number = 300): void {
    if (this.disabled || this.locked) {
      return;
    }
    this.request?.unsubscribe();
    this.query = value;
    this.selected = null;
    this.changed('');
    this.accountSelected.emit(null);
    this.error = '';
    this.results = [];
    this.total = 0;
    this.offset = offset;
    const query = value.trim();
    this.searched = this.referenceOnly || query.length >= 2 || /^\d+$/.test(query);
    this.loading = this.searched;
    if (!this.searched) {
      return;
    }
    this.request = timer(delay)
      .pipe(
        switchMap(() =>
          this.referenceOnly
            ? this.service.search(query, offset, false, true)
            : this.service.search(query, offset, this.teller),
        ),
      )
      .subscribe({
        next: (page) => {
          this.loading = false;
          this.results = page.pageItems || [];
          this.total = page.totalFilteredRecords;
          // Only a complete account number is unambiguous. Names and client IDs always require a choice.
          const matches = this.results.filter(
            (account) => account.accountNo === query && (this.referenceOnly || account.active),
          );
          const exact = matches.length === 1 && (!this.referenceOnly || this.total === 1) ? matches[0] : null;
          if (offset === 0 && exact) {
            this.select(exact);
          }
        },
        error: (error) => {
          this.loading = false;
          this.error =
            error?.status === 403
              ? 'You do not have access to account lookup. Contact your administrator.'
              : 'Accounts could not be loaded. Your search has been kept; please try again.';
        },
      });
  }

  select(account: LookupAccount): void {
    if ((!this.referenceOnly && !account.active) || this.disabled || this.locked) {
      return;
    }
    this.request?.unsubscribe();
    this.selected = account;
    this.loading = false;
    this.results = [];
    this.changed(account[this.valueKey]);
    this.touched();
    this.accountSelected.emit(account);
  }

  clear(): void {
    this.search('', 0, 0);
    this.touched();
    this.changeDetector.detectChanges();
    this.searchInput?.nativeElement.focus();
  }

  writeValue(value: number | string): void {
    if (this.selected && this.selected[this.valueKey] === value) {
      return;
    }
    this.request?.unsubscribe();
    this.selected = null;
    this.query = '';
    this.results = [];
    this.loading = false;
    this.searched = false;
    this.error = '';
  }
  registerOnChange(fn: (value: number | string) => void): void {
    this.changed = fn;
  }
  registerOnTouched(fn: () => void): void {
    this.touched = fn;
  }
  setDisabledState(disabled: boolean): void {
    this.disabled = disabled;
    if (disabled) {
      this.request?.unsubscribe();
      this.loading = false;
    }
  }
  ngOnDestroy(): void {
    this.request?.unsubscribe();
  }
}
