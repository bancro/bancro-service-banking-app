import { Component, ChangeDetectionStrategy } from '@angular/core';
import { ComponentFixture, TestBed, fakeAsync, tick, waitForAsync } from '@angular/core/testing';
import { FormControl, Validators } from '@angular/forms';
import { By } from '@angular/platform-browser';
import { Subject } from 'rxjs';
import { SharedModule } from '../shared.module';
import { AccountLookupComponent } from './account-lookup.component';
import { AccountLookupService, AccountSearchPage, LookupAccount } from './account-lookup.service';

@Component({
  template:
    '<mifosx-account-lookup [formControl]="account" valueKey="accountNo" [teller]="true" (accountSelected)="selected = $event"></mifosx-account-lookup>',
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: false,
})
class LookupHostComponent {
  account = new FormControl('', Validators.required);
  selected: LookupAccount;
}
describe('Shared account lookup', () => {
  let fixture: ComponentFixture<LookupHostComponent>;
  let component: AccountLookupComponent;
  let service: any;
  let response: Subject<AccountSearchPage>;
  const account: LookupAccount = {
    id: 1,
    accountNo: '000001',
    clientId: 7,
    clientName: 'Ada Customer',
    clientNumber: 'C0007',
    productName: 'Everyday savings',
    accountType: 'Savings',
    officeName: 'Head Office',
    currencyCode: 'NGN',
    accountBalance: 125.5,
    active: true,
    statusLabel: 'Active',
  };
  beforeEach(waitForAsync(() => {
    response = new Subject();
    service = { search: jasmine.createSpy('search').and.returnValue(response) };
    TestBed.configureTestingModule({
      imports: [SharedModule],
      declarations: [LookupHostComponent],
      providers: [{ provide: AccountLookupService, useValue: service }],
      errorOnUnknownElements: true,
      errorOnUnknownProperties: true,
    }).compileComponents();
  }));
  beforeEach(() => {
    fixture = TestBed.createComponent(LookupHostComponent);
    fixture.detectChanges();
    component = fixture.debugElement.query(By.directive(AccountLookupComponent)).componentInstance;
  });
  function type(value: string) {
    const input = fixture.nativeElement.querySelector('input');
    input.value = value;
    input.dispatchEvent(new Event('input'));
    fixture.detectChanges();
  }
  it('browses all reference accounts and permits a closed reference without a balance or transaction claim', fakeAsync(() => {
    component.referenceOnly = true;
    component.search('', 0, 0);
    tick();
    expect(service.search).toHaveBeenCalledWith('', 0, false, true);
    const closed = { ...account, active: false, statusLabel: 'Closed', accountType: 'Fixed deposit' };
    response.next({ pageItems: [closed], totalFilteredRecords: 1 });
    fixture.detectChanges();
    fixture.nativeElement.querySelector('.account-result').click();
    fixture.detectChanges();
    expect(fixture.componentInstance.account.value).toBe('000001');
    expect(fixture.nativeElement.querySelector('.selected-account').textContent).toContain('Fixed deposit');
    expect(fixture.nativeElement.querySelector('.selected-account').textContent).not.toContain('Account balance');
  }));
  it('requires a choice when an account number occurs in multiple reference account types', fakeAsync(() => {
    component.referenceOnly = true;
    type('000001');
    tick(300);
    response.next({ pageItems: [account, { ...account, accountType: 'Loan' }], totalFilteredRecords: 2 });
    fixture.detectChanges();
    expect(component.selected).toBeNull();
    expect(fixture.componentInstance.account.value).toBe('');
  }));
  it('does not change ordinary transaction lookup eligibility when reference mode is off', () => {
    component.select({ ...account, active: false, statusLabel: 'Closed' });
    expect(fixture.componentInstance.account.value).toBe('');
    expect(component.selected).toBeNull();
  });
  it('automatically fills the name only for a complete active account number, preserving leading zeros', fakeAsync(() => {
    type('000001');
    tick(300);
    expect(service.search).toHaveBeenCalledWith('000001', 0, true);
    response.next({ pageItems: [account], totalFilteredRecords: 1 });
    fixture.detectChanges();
    expect(fixture.componentInstance.account.value).toBe('000001');
    expect(fixture.componentInstance.selected.clientName).toBe('Ada Customer');
    expect(fixture.nativeElement.querySelector('.selected-account').textContent).toContain('Ada Customer');
    expect(fixture.nativeElement.querySelector('.selected-account').textContent).toContain('125.50 NGN');
  }));
  it('requires a deliberate choice for a customer-name or client-ID match', fakeAsync(() => {
    type('7');
    tick(300);
    response.next({ pageItems: [account], totalFilteredRecords: 1 });
    fixture.detectChanges();
    expect(fixture.componentInstance.account.invalid).toBe(true);
    expect(component.selected).toBeNull();
    fixture.nativeElement.querySelector('.account-result').click();
    fixture.detectChanges();
    expect(fixture.componentInstance.account.valid).toBe(true);
    expect(fixture.componentInstance.selected).toEqual(account);
  }));
  it('clears the old name and form value immediately when changing accounts', fakeAsync(() => {
    component.select(account);
    fixture.detectChanges();
    fixture.nativeElement.querySelector('button[aria-label="Change Customer account"]').click();
    fixture.detectChanges();
    expect(fixture.componentInstance.selected).toBeNull();
    expect(fixture.componentInstance.account.value).toBe('');
    expect(fixture.nativeElement.querySelector('.selected-account')).toBeNull();
    expect(document.activeElement).toBe(fixture.nativeElement.querySelector('input'));
    expect(service.search).not.toHaveBeenCalled();
  }));
  it('cancels stale requests immediately, including during the next debounce', fakeAsync(() => {
    type('Ada');
    tick(300);
    expect(response.observers.length).toBe(1);
    type('Bea');
    expect(response.observers.length).toBe(0);
    response.next({ pageItems: [account], totalFilteredRecords: 1 });
    expect(component.results.length).toBe(0);
    tick(300);
    fixture.destroy();
    expect(response.observers.length).toBe(0);
  }));
  it('shows inactive accounts without allowing them to be selected or auto-filled', fakeAsync(() => {
    const closed = { ...account, active: false, statusLabel: 'Closed' };
    type('000001');
    tick(300);
    response.next({ pageItems: [closed], totalFilteredRecords: 1 });
    fixture.detectChanges();
    const button = fixture.nativeElement.querySelector('.account-result');
    expect(button.disabled).toBe(true);
    expect(button.textContent).toContain('Unavailable for transactions');
    component.select(closed);
    expect(component.selected).toBeNull();
    expect(fixture.componentInstance.account.invalid).toBe(true);
  }));
  it('uses backend offsets and total counts beyond the first page', fakeAsync(() => {
    type('Ada');
    tick(300);
    response.next({ pageItems: [account], totalFilteredRecords: 17 });
    fixture.detectChanges();
    fixture.nativeElement.querySelector('button[aria-label="Next page"]').click();
    tick();
    expect(service.search).toHaveBeenCalledWith('Ada', 5, true);
  }));
  it('distinguishes empty results, denied access and retryable failure while retaining search text', fakeAsync(() => {
    type('missing');
    tick(300);
    response.next({ pageItems: [], totalFilteredRecords: 0 });
    fixture.detectChanges();
    expect(fixture.nativeElement.textContent).toContain('No matching accounts');
    type('Ada');
    tick(300);
    response.error({ status: 403 });
    fixture.detectChanges();
    expect(fixture.nativeElement.textContent).toContain('do not have access');
    expect(component.query).toBe('Ada');
    response = new Subject();
    service.search.and.returnValue(response);
    component.search('Ada', 0, 0);
    tick();
    response.error({ status: 500 });
    fixture.detectChanges();
    expect(fixture.nativeElement.textContent).toContain('please try again');
    expect(component.query).toBe('Ada');
  }));
  it('clears the selected card on form reset and prevents selection while locked', () => {
    component.select(account);
    fixture.detectChanges();
    fixture.componentInstance.account.reset();
    fixture.detectChanges();
    expect(component.selected).toBeNull();
    expect(fixture.nativeElement.querySelector('.selected-account')).toBeNull();
    component.locked = true;
    component.select(account);
    expect(component.selected).toBeNull();
  });
  it('never searches on initial render or one-character names and cancels on disable', fakeAsync(() => {
    type('a');
    tick(400);
    expect(service.search).not.toHaveBeenCalled();
    type('Ada');
    tick(300);
    fixture.componentInstance.account.disable();
    fixture.detectChanges();
    expect(response.observers.length).toBe(0);
    expect(fixture.nativeElement.querySelector('input').disabled).toBe(true);
  }));
});
