import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ActivatedRoute, Router } from '@angular/router';
import { MatDialog } from '@angular/material/dialog';
import { BehaviorSubject, of, Subject, throwError } from 'rxjs';
import { AuthenticationService } from 'app/core/authentication/authentication.service';
import { SettingsService } from 'app/settings/settings.service';
import { TasksService } from '../tasks.service';
import { ViewCheckerInboxComponent } from './view-checker-inbox.component';

describe('ViewCheckerInboxComponent', () => {
  let component: ViewCheckerInboxComponent;
  let fixture: ComponentFixture<ViewCheckerInboxComponent>;
  let record: any;
  let data: BehaviorSubject<any>;
  let confirmed: Subject<any>;
  let tasks: any;
  let permissions: string[];
  let dialog: any;
  beforeEach(async () => {
    record = {
      id: 42,
      actionName: 'UPDATE',
      entityName: 'CONFIGURATION',
      maker: 'Synthetic maker',
      madeOnDate: [2026, 12, 8],
      processingResult: 'Pending',
      commandAsJson: '{"value":42}',
    };
    data = new BehaviorSubject({ checkerInboxDetail: record });
    confirmed = new Subject();
    permissions = ['UPDATE_CONFIGURATION_CHECKER'];
    dialog = { open: jasmine.createSpy('open').and.returnValue({ afterClosed: () => confirmed, close: () => {} }) };
    tasks = {
      executeMakerCheckerAction: jasmine.createSpy('decision').and.returnValue(of({ commandId: 42 })),
      deleteMakerChecker: jasmine.createSpy('delete').and.returnValue(of({ commandId: 42 })),
      getCheckerInboxDetail: jasmine
        .createSpy('read')
        .and.returnValue(of({ ...record, processingResult: 'Processed' })),
    };
    await TestBed.configureTestingModule({
      declarations: [ViewCheckerInboxComponent],
      providers: [
        {
          provide: ActivatedRoute,
          useFactory: (router: Router) => ({ ...router.routerState.root, data }),
          deps: [Router],
        },
        { provide: AuthenticationService, useValue: { getCredentials: () => ({ permissions }) } },
        { provide: SettingsService, useValue: { language: { code: 'en' }, dateFormat: 'dd MMMM yyyy' } },
        { provide: TasksService, useValue: tasks },
        { provide: MatDialog, useValue: dialog },
      ],
      errorOnUnknownElements: true,
      errorOnUnknownProperties: true,
    }).compileComponents();
    fixture = TestBed.createComponent(ViewCheckerInboxComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });
  function click(label: string): void {
    const button = Array.from(fixture.nativeElement.querySelectorAll('button')).find(
      (element: any) => element.textContent.trim() === label,
    ) as HTMLButtonElement;
    expect(button).toBeTruthy();
    button.click();
  }
  it('should create the real review template with requested values and icon actions', () => {
    expect(component).toBeTruthy();
    expect(fixture.nativeElement.textContent).toContain('Synthetic maker');
    expect(fixture.nativeElement.textContent).toContain('42');
    expect(fixture.nativeElement.querySelectorAll('button mifosx-bancro-icon').length).toBe(4);
  });
  for (const result of [undefined, false, { confirm: false }]) {
    it('does not submit after a dismissed confirmation: ' + String(result), () => {
      click('Approve');
      confirmed.next(result);
      expect(tasks.executeMakerCheckerAction).not.toHaveBeenCalled();
      expect(component.confirming).toBe(false);
    });
  }
  it('blocks duplicate dialogs and duplicate submission while pending', () => {
    const pending = new Subject();
    tasks.executeMakerCheckerAction.and.returnValue(pending);
    click('Approve');
    click('Approve');
    expect(dialog.open.calls.count()).toBe(1);
    confirmed.next(true);
    component.review('approve', null);
    expect(tasks.executeMakerCheckerAction.calls.count()).toBe(1);
    expect(component.pending).toBe(true);
  });
  it('rechecks permission when confirming', () => {
    click('Approve');
    permissions = [];
    confirmed.next(true);
    expect(tasks.executeMakerCheckerAction).not.toHaveBeenCalled();
  });
  it('hides decision controls from read-only users', () => {
    permissions = ['READ_AUDIT'];
    fixture.detectChanges();
    expect(fixture.nativeElement.textContent).toContain('A checker with permission');
    component.review('approve', null);
    expect(dialog.open).not.toHaveBeenCalled();
  });
  for (const action of ['approve', 'reject']) {
    it('confirms ' + action + ' against the persisted audit status', () => {
      tasks.getCheckerInboxDetail.and.returnValue(
        of({ ...record, processingResult: action === 'approve' ? 'Processed' : 'Rejected' }),
      );
      click(action === 'approve' ? 'Approve' : 'Reject');
      confirmed.next(true);
      expect(tasks.executeMakerCheckerAction).toHaveBeenCalledWith(42, action);
      expect(tasks.getCheckerInboxDetail).toHaveBeenCalledWith(42);
      expect(component.notice).toContain(action === 'approve' ? 'approved' : 'rejected');
      expect(component.canDecide('approve')).toBe(false);
    });
  }
  for (const failure of [{ status: 0 }, { status: 500 }, { status: 403 }, { status: 404 }]) {
    it('locks retry after HTTP ' + failure.status + ' until refresh', () => {
      tasks.executeMakerCheckerAction.and.returnValue(throwError(() => failure));
      click('Approve');
      confirmed.next(true);
      expect(component.error.length).toBeGreaterThan(0);
      expect(component.uncertain).toBe(true);
      expect(component.canDecide('approve')).toBe(false);
      tasks.getCheckerInboxDetail.and.returnValue(of(record));
      component.refresh();
      expect(component.canDecide('approve')).toBe(true);
    });
  }
  it('does not claim success from an unrelated audit response', () => {
    tasks.getCheckerInboxDetail.and.returnValue(of({ ...record, id: 99, processingResult: 'Processed' }));
    click('Approve');
    confirmed.next(true);
    expect(component.notice).toBe('');
    expect(component.uncertain).toBe(true);
  });
  it('locks further decisions when success cannot be read back', () => {
    tasks.getCheckerInboxDetail.and.returnValue(throwError(() => ({ status: 500 })));
    click('Approve');
    confirmed.next(true);
    expect(component.uncertain).toBe(true);
    expect(component.notice).toBe('');
  });
  it('handles malformed saved JSON without crashing and blocks approval', () => {
    data.next({ checkerInboxDetail: { ...record, commandAsJson: 'broken' } });
    fixture.detectChanges();
    expect(component.malformed).toBe(true);
    expect(component.canDecide('approve')).toBe(false);
    expect(component.canDecide('reject')).toBe(true);
  });
  it('renders structured values and masks credential fields at any depth', () => {
    data.next({
      checkerInboxDetail: {
        ...record,
        commandAsJson: JSON.stringify({
          password: 'sensitive-test',
          details: { secret: 'nested-test', enabled: true },
        }),
      },
    });
    fixture.detectChanges();
    const text = fixture.nativeElement.textContent;
    expect(text).toContain('Hidden for security');
    expect(text).toContain('enabled');
    expect(text).not.toContain('sensitive-test');
    expect(text).not.toContain('nested-test');
  });
  it('only confirms deletion for the requested command', () => {
    click('Delete request');
    confirmed.next(true);
    expect(tasks.deleteMakerChecker).toHaveBeenCalledWith(42);
    expect(component.removed).toBe(true);
    expect(component.canDecide('delete')).toBe(false);
  });
  it('rejects mismatched deletion acknowledgments', () => {
    tasks.deleteMakerChecker.and.returnValue(of({ commandId: 99 }));
    click('Delete request');
    confirmed.next(true);
    expect(component.removed).toBe(false);
    expect(component.uncertain).toBe(true);
  });
  it('does not execute a dismissed dialog after navigation destroys the component', () => {
    click('Approve');
    fixture.destroy();
    confirmed.next(true);
    expect(tasks.executeMakerCheckerAction).not.toHaveBeenCalled();
  });
});
