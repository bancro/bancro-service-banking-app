import { CommonModule } from '@angular/common';
import { NO_ERRORS_SCHEMA } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { MatDialog } from '@angular/material/dialog';
import { Router } from '@angular/router';
import { of, Subject, throwError } from 'rxjs';
import { AuthenticationService } from 'app/core/authentication/authentication.service';
import { LoansService } from 'app/loans/loans.service';
import { SystemService } from 'app/system/system.service';
import { TasksService } from 'app/tasks/tasks.service';
import { SettingsService } from 'app/settings/settings.service';
import { LoanLockedComponent } from './loan-locked.component';

describe('Locked loan paging and execution controls', () => {
  let fixture: ComponentFixture<LoanLockedComponent>;
  let component: LoanLockedComponent;
  let tasks: any;
  let system: any;
  let loans: any;
  let dialog: any;
  let router: any;
  let confirm: Subject<any>;
  let run: Subject<any>;
  let permissions: string[];
  const rows: { loanId: number; error: string; lockOwner: string; lockPlacedOn: string | null }[] = [
    { loanId: 10, error: 'First failure', lockOwner: 'COB', lockPlacedOn: '2026-12-03T12:00:00' },
    { loanId: 20, error: 'Second failure', lockOwner: 'INLINE', lockPlacedOn: null },
  ];
  beforeEach(async () => {
    confirm = new Subject();
    run = new Subject();
    permissions = ['EXECUTE_INLINE_JOB'];
    tasks = { getAllLoansLocked: jasmine.createSpy().and.returnValue(of({ content: rows })) };
    system = { runInlineCOB: jasmine.createSpy().and.returnValue(run) };
    loans = { getLoanAccountDetails: jasmine.createSpy().and.returnValue(of({ clientId: 5 })) };
    dialog = { open: jasmine.createSpy().and.returnValue({ afterClosed: () => confirm }) };
    router = { navigateByUrl: jasmine.createSpy() };
    await TestBed.configureTestingModule({
      imports: [CommonModule],
      declarations: [LoanLockedComponent],
      providers: [
        { provide: SettingsService, useValue: { dateFormat: 'dd MMMM YYYY' } },
        { provide: TasksService, useValue: tasks },
        { provide: SystemService, useValue: system },
        { provide: LoansService, useValue: loans },
        { provide: MatDialog, useValue: dialog },
        { provide: Router, useValue: router },
        { provide: AuthenticationService, useValue: { getCredentials: () => ({ permissions }) } },
      ],
      schemas: [NO_ERRORS_SCHEMA],
    }).compileComponents();
    fixture = TestBed.createComponent(LoanLockedComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });
  afterEach(() => fixture.destroy());
  it('requests a bounded backend page and renders native rows and controls', () => {
    expect(tasks.getAllLoansLocked).toHaveBeenCalledWith(0, 25);
    expect(fixture.nativeElement.querySelectorAll('tbody tr').length).toBe(2);
    expect(fixture.nativeElement.querySelector('mat-form-field')).toBeNull();
    expect(component.hasNextPage).toBe(false);
  });
  it('requests new server pages and resets page index when the size changes', () => {
    tasks.getAllLoansLocked.and.returnValue(of({ content: Array.from({ length: 25 }, (_, i) => ({ loanId: i + 1 })) }));
    component.getLoansLocked(1);
    expect(tasks.getAllLoansLocked).toHaveBeenCalledWith(1, 25);
    expect(component.hasNextPage).toBe(true);
    component.changePageSize('10');
    expect(tasks.getAllLoansLocked).toHaveBeenCalledWith(0, 10);
    expect(component.currentPage).toBe(0);
    component.changePageSize('5000');
    expect(component.pageSize).toBe(10);
  });
  it('selects only filtered visible rows and clears hidden selections when the filter changes', () => {
    component.masterToggle();
    expect(component.selected.size).toBe(2);
    component.applyFilter('second');
    expect(component.selected.size).toBe(0);
    component.masterToggle();
    expect(Array.from(component.selected)).toEqual([20]);
    component.toggle(rows[0]);
    expect(Array.from(component.selected)).toEqual([20]);
  });
  it('clears selections and stale rows while a page request is pending', () => {
    component.masterToggle();
    const request = new Subject();
    tasks.getAllLoansLocked.and.returnValue(request);
    component.getLoansLocked(1);
    component.getLoansLocked(2);
    expect(component.selected.size).toBe(0);
    expect(component.loans.length).toBe(0);
    expect(tasks.getAllLoansLocked).toHaveBeenCalledTimes(2);
    expect(component.canSelect).toBe(false);
    request.next({ content: [] });
    expect(component.currentPage).toBe(1);
    expect(component.hasNextPage).toBe(false);
  });
  it('distinguishes load failure from an empty list and clears previous records', () => {
    tasks.getAllLoansLocked.and.returnValue(throwError({ status: 500 }));
    component.getLoansLocked(0);
    expect(component.error).toContain('could not be loaded');
    expect(component.loans).toEqual([]);
    expect(component.canSelect).toBe(false);
  });
  it('blocks selection and execution without permission or during global processing', () => {
    permissions = [];
    component.masterToggle();
    component.toggle(rows[0]);
    component.runInlineCOB();
    expect(component.selected.size).toBe(0);
    expect(dialog.open).not.toHaveBeenCalled();
    permissions = ['EXECUTE_INLINE_JOB'];
    component.canProcess = false;
    component.masterToggle();
    expect(component.selected.size).toBe(0);
  });
  it('cancels a dismissed confirmation without starting a job', () => {
    component.toggle(rows[0]);
    component.runInlineCOB();
    confirm.next(undefined);
    expect(component.pending).toBe(false);
    expect(system.runInlineCOB).not.toHaveBeenCalled();
  });
  it('submits only selected visible IDs and prevents duplicate requests or filter changes', () => {
    component.applyFilter('second');
    component.masterToggle();
    component.runInlineCOB();
    component.runInlineCOB();
    component.applyFilter('first');
    expect(component.filter).toBe('second');
    expect(dialog.open).toHaveBeenCalledTimes(1);
    confirm.next({ confirm: true });
    component.runInlineCOB();
    expect(system.runInlineCOB).toHaveBeenCalledTimes(1);
    expect(system.runInlineCOB).toHaveBeenCalledWith('LOAN_COB', { loanIds: [20] });
  });
  it('rechecks authorization and processing state when confirmation returns', () => {
    component.toggle(rows[0]);
    component.runInlineCOB();
    component.canProcess = false;
    confirm.next({ confirm: true });
    expect(system.runInlineCOB).not.toHaveBeenCalled();
    expect(component.pending).toBe(false);
  });
  it('refreshes the server page and clears selections after an accepted request', () => {
    component.toggle(rows[0]);
    component.runInlineCOB();
    confirm.next({ confirm: true });
    run.next({});
    expect(tasks.getAllLoansLocked).toHaveBeenCalledTimes(2);
    expect(component.selected.size).toBe(0);
  });
  it('blocks repeat execution after an unconfirmed request until refreshed', () => {
    component.toggle(rows[0]);
    component.runInlineCOB();
    confirm.next({ confirm: true });
    run.error({ status: 500 });
    expect(component.error).toContain('could not be confirmed');
    expect(component.selected.size).toBe(0);
    component.masterToggle();
    component.runInlineCOB();
    expect(system.runInlineCOB).toHaveBeenCalledTimes(1);
    component.getLoansLocked(0);
    expect(component.canSelect).toBe(true);
  });
  it('escapes markup in error details and does not change selection when action buttons are clicked', () => {
    component.showDetails({ stacktrace: '<img src=x onerror=alert(1)>&' });
    expect(dialog.open.calls.mostRecent().args[1].data).toBe(
      '<pre><code>&lt;img src=x onerror=alert(1)&gt;&amp;</code></pre>',
    );
    fixture.nativeElement.querySelector('button[aria-label="Open loan 10"]').click();
    expect(component.selected.size).toBe(0);
    expect(router.navigateByUrl).toHaveBeenCalledWith('/clients/5/loans-accounts/10/general');
  });
  it('shows a recoverable account-opening failure', () => {
    loans.getLoanAccountDetails.and.returnValue(throwError({ status: 500 }));
    component.viewLoanAccount(rows[0]);
    expect(component.opening).toBe(false);
    expect(component.notice).toContain('could not be opened');
  });
  it('cancels outstanding confirmation subscriptions on destruction', () => {
    component.toggle(rows[0]);
    component.runInlineCOB();
    fixture.destroy();
    confirm.next({ confirm: true });
    expect(system.runInlineCOB).not.toHaveBeenCalled();
  });
});
