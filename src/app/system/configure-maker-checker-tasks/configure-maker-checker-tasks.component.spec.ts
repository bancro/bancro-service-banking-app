import { CommonModule } from '@angular/common';
import { NO_ERRORS_SCHEMA } from '@angular/core';
import { ComponentFixture, TestBed, fakeAsync, tick } from '@angular/core/testing';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { MatDialog } from '@angular/material/dialog';
import { BehaviorSubject, Subject, of, throwError } from 'rxjs';
import { AuthenticationService } from 'app/core/authentication/authentication.service';
import { ConfigurationWizardService } from '../../configuration-wizard/configuration-wizard.service';
import { PopoverService } from '../../configuration-wizard/popover/popover.service';
import { SystemService } from '../system.service';
import { ConfigureMakerCheckerTasksComponent } from './configure-maker-checker-tasks.component';

describe('Maker-checker configuration controls', () => {
  let component: ConfigureMakerCheckerTasksComponent;
  let fixture: ComponentFixture<ConfigureMakerCheckerTasksComponent>;
  let route: BehaviorSubject<any>;
  let service: any;
  let dialog: any;
  let confirm: Subject<any>;
  let save: Subject<any>;
  let grants: string[];
  let source: any[];
  beforeEach(async () => {
    source = [
      { code: 'CREATE_LOAN', grouping: 'portfolio', selected: false },
      { code: 'UPDATE_USER', grouping: 'administration', selected: true },
      { code: 'DELETE_LOAN', grouping: 'portfolio', selected: true },
    ];
    route = new BehaviorSubject({ permissions: source });
    confirm = new Subject();
    save = new Subject();
    grants = ['UPDATE_PERMISSION'];
    service = {
      getMakerCheckerPermissions: jasmine.createSpy().and.returnValue(of(source)),
      updateMakerCheckerPermission: jasmine.createSpy().and.returnValue(save),
    };
    dialog = { open: jasmine.createSpy().and.returnValue({ afterClosed: () => confirm, close: jasmine.createSpy() }) };
    await TestBed.configureTestingModule({
      imports: [CommonModule, FormsModule],
      declarations: [ConfigureMakerCheckerTasksComponent],
      providers: [
        { provide: ActivatedRoute, useValue: { data: route } },
        { provide: SystemService, useValue: service },
        { provide: Router, useValue: { navigate: jasmine.createSpy() } },
        { provide: MatDialog, useValue: dialog },
        { provide: ConfigurationWizardService, useValue: {} },
        { provide: PopoverService, useValue: { open: jasmine.createSpy() } },
        { provide: AuthenticationService, useValue: { getCredentials: () => ({ permissions: grants }) } },
      ],
      schemas: [NO_ERRORS_SCHEMA],
    }).compileComponents();
    fixture = TestBed.createComponent(ConfigureMakerCheckerTasksComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });
  afterEach(() => fixture.destroy());
  function change() {
    component.editTask();
    component.toggle(component.tasks[0], true);
  }
  it('renders native fields and combines unsorted category entries without losing tasks', () => {
    expect(component.groupings).toEqual(['portfolio', 'administration']);
    expect(component.visible.length).toBe(2);
    expect(fixture.nativeElement.querySelector('select')).toBeTruthy();
    expect(fixture.nativeElement.querySelector('mat-checkbox')).toBeNull();
    expect(fixture.nativeElement.querySelectorAll('tbody input').length).toBe(2);
    expect(fixture.nativeElement.querySelector('tbody input').disabled).toBe(true);
  });
  it('keeps edits across categories and Cancel restores an independent snapshot', () => {
    change();
    component.showPermissions('administration');
    component.toggle(component.tasks[1], false);
    expect(component.changes.length).toBe(2);
    expect(source[0].selected).toBe(false);
    component.cancel();
    expect(component.changes.length).toBe(0);
    expect(component.tasks[1].selected).toBe(true);
    expect(service.updateMakerCheckerPermission).not.toHaveBeenCalled();
  });
  it('sends only changed settings after explicit review and blocks double submission', () => {
    change();
    component.submit();
    component.submit();
    expect(dialog.open).toHaveBeenCalledTimes(1);
    expect(service.updateMakerCheckerPermission).not.toHaveBeenCalled();
    confirm.next(true);
    expect(service.updateMakerCheckerPermission).toHaveBeenCalledWith({ permissions: { CREATE_LOAN: true } });
    component.submit();
    expect(service.updateMakerCheckerPermission).toHaveBeenCalledTimes(1);
    save.next({ commandId: 19 });
    expect(component.notice).toContain('awaiting approval');
    expect(component.editing).toBe(false);
    expect(component.tasks[0].selected).toBe(false);
    expect(service.getMakerCheckerPermissions).toHaveBeenCalledTimes(1);
  });
  it('keeps unsubmitted edits when review is dismissed', () => {
    change();
    component.submit();
    confirm.next(undefined);
    expect(component.pending).toBe(false);
    expect(component.changes.length).toBe(1);
    expect(service.updateMakerCheckerPermission).not.toHaveBeenCalled();
  });
  it('retains edits and exposes a recovery message after save failure', () => {
    change();
    component.submit();
    confirm.next(true);
    save.error({ status: 403 });
    expect(component.pending).toBe(false);
    expect(component.editing).toBe(true);
    expect(component.changes.length).toBe(1);
    expect(component.error).toContain('Cancel and refresh');
  });
  it('guards read-only users and rechecks permission after review', () => {
    grants = [];
    component.editTask();
    component.toggle(component.tasks[0], true);
    component.submit();
    expect(component.editing).toBe(false);
    expect(component.tasks[0].selected).toBe(false);
    expect(dialog.open).not.toHaveBeenCalled();
    grants = ['ALL_FUNCTIONS'];
    change();
    component.submit();
    grants = [];
    confirm.next(true);
    expect(service.updateMakerCheckerPermission).not.toHaveBeenCalled();
    expect(component.pending).toBe(false);
  });
  it('does not save reverted edits or refresh while editing', () => {
    change();
    component.toggle(component.tasks[0], false);
    component.submit();
    component.refresh();
    expect(dialog.open).not.toHaveBeenCalled();
    expect(service.getMakerCheckerPermissions).not.toHaveBeenCalled();
  });
  it('searches and pages a bounded visible list without dropping hidden edits', () => {
    route.next({
      permissions: Array.from({ length: 45 }, (_, i) => ({
        code: 'CREATE_TASK_' + i,
        grouping: 'system',
        selected: false,
      })),
    });
    expect(component.visible.length).toBe(20);
    component.changePage(-1);
    expect(component.page).toBe(0);
    component.editTask();
    component.toggle(component.tasks[0], true);
    component.changePage(1);
    expect(component.visible[0].code).toBe('CREATE_TASK_20');
    component.changePage(1);
    expect(component.visible.length).toBe(5);
    component.changePage(1);
    expect(component.page).toBe(2);
    component.search = 'task 44';
    component.page = 0;
    expect(component.filtered.length).toBe(1);
    expect(component.changes.length).toBe(1);
  });
  it('handles missing and empty data without offering a save', () => {
    route.next({});
    expect(component.error).toContain('could not be loaded');
    expect(component.tasks).toEqual([]);
    component.editTask();
    expect(component.editing).toBe(false);
    route.next({ permissions: [] });
    expect(component.error).toBe('');
    expect(component.lastVisible).toBe(0);
  });
  it('recovers from a failed refresh and uses the first available category', () => {
    service.getMakerCheckerPermissions.and.returnValue(throwError({ status: 500 }));
    component.refresh();
    expect(component.loading).toBe(false);
    expect(component.tasks).toEqual([]);
    expect(component.error).toContain('Refresh');
    service.getMakerCheckerPermissions.and.returnValue(
      of([{ code: 'CREATE_USER', grouping: 'administration', selected: false }]),
    );
    component.refresh();
    expect(component.selectedItem).toBe('administration');
    expect(component.error).toBe('');
  });
  it('releases a stalled save after the request timeout', fakeAsync(() => {
    change();
    component.submit();
    confirm.next(true);
    tick(30001);
    expect(component.pending).toBe(false);
    expect(component.error).toContain('could not be confirmed');
  }));
  it('cancels subscriptions on route reuse and destruction', () => {
    change();
    component.submit();
    confirm.next(true);
    expect(save.observers.length).toBe(1);
    route.next({ permissions: source });
    expect(save.observers.length).toBe(0);
    expect(component.editing).toBe(false);
    change();
    component.submit();
    component.ngOnDestroy();
    confirm.next(true);
    expect(service.updateMakerCheckerPermission).toHaveBeenCalledTimes(1);
    expect(route.observers.length).toBe(0);
  });
});
