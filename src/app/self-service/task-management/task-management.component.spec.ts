import { of, Subject, throwError } from 'rxjs';
import { TestBed } from '@angular/core/testing';
import { HttpClient } from '@angular/common/http';
import { RouterTestingModule } from '@angular/router/testing';
import { NoopAnimationsModule } from '@angular/platform-browser/animations';
import { AuthenticationService } from 'app/core/authentication/authentication.service';
import { SelfServiceModule } from '../self-service.module';
import { TaskManagementComponent } from './task-management.component';
describe('Customer-access task review', () => {
  let component: TaskManagementComponent;
  let http: any;
  let auth: any;
  let dialog: any;
  let ref: any;
  beforeEach(() => {
    http = jasmine.createSpyObj('http', ['get', 'post']);
    http.get.and.returnValue(of({ pageItems: [], totalFilteredRecords: 0 }));
    http.post.and.returnValue(of({ resourceId: 7 }));
    auth = { getCredentials: () => ({ permissions: ['READ_USER'] }) };
    ref = jasmine.createSpyObj('dialogRef', ['close']);
    dialog = { open: jasmine.createSpy('open').and.returnValue(ref) };
    component = new TaskManagementComponent(http, auth, dialog);
  });
  it('sends search and page boundaries to the backend and resets the page for a new search', () => {
    component.page = 2;
    component.search = ' customer ';
    http.get.and.returnValue(of({ pageItems: [{ id: 7 }], totalFilteredRecords: 50 }));
    component.load();
    let params = http.get.calls.mostRecent().args[1].params;
    expect(params.get('offset')).toBe('20');
    expect(params.get('search')).toBe('customer');
    component.load(true);
    params = http.get.calls.mostRecent().args[1].params;
    expect(params.get('offset')).toBe('0');
  });
  it('blocks reads without permission and clears stale records after failure', () => {
    auth.getCredentials = () => ({ permissions: [] as string[] });
    component.load();
    expect(http.get).not.toHaveBeenCalled();
    auth.getCredentials = () => ({ permissions: ['READ_USER'] });
    component.rows = [{ id: 7 }];
    http.get.and.returnValue(throwError(new Error('offline')));
    component.load();
    expect(component.rows).toEqual([]);
    expect(component.error).toContain('could not be loaded');
  });
  it('opens a review dialog and Cancel makes no decision request', () => {
    component.review({ id: 7, canDecide: true });
    expect(dialog.open).toHaveBeenCalled();
    component.close();
    expect(ref.close).toHaveBeenCalled();
    expect(http.post).not.toHaveBeenCalled();
  });
  it('blocks own requests and duplicate submissions while a decision is pending', () => {
    component.selected = { id: 7, canDecide: false };
    component.decide('approve');
    expect(http.post).not.toHaveBeenCalled();
    component.selected.canDecide = true;
    const pending = new Subject<any>();
    http.post.and.returnValue(pending);
    component.decide('reject');
    component.decide('approve');
    component.close();
    expect(http.post.calls.count()).toBe(1);
    expect(http.post.calls.mostRecent().args[2].params.get('command')).toBe('reject');
    expect(component.selected.id).toBe(7);
    pending.next({});
    expect(component.selected).toBeNull();
    expect(component.notice).toContain('rejected');
  });
  it('retains the review and requires refreshing after an unconfirmed decision', () => {
    component.selected = { id: 7, canDecide: true };
    http.post.and.returnValue(throwError(new Error('timeout')));
    component.decide('approve');
    expect(component.selected.id).toBe(7);
    expect(component.pending).toBe(false);
    expect(component.decisionError).toContain('refresh');
    component.decide('approve');
    expect(http.post.calls.count()).toBe(1);
  });
  it('shows only approved review fields and renders empty ID lists explicitly', () => {
    component.selected = { changes: { roles: [], isSelfServiceUser: 'true', password: 'hidden' } };
    expect(component.changeKeys).toEqual(['roles', 'isSelfServiceUser']);
    expect(component.value('roles')).toBe('None');
    expect(component.value('isSelfServiceUser')).toBe('Yes');
  });
  it('cancels old page requests so a late result cannot replace the current search', () => {
    const old = new Subject<any>();
    http.get.and.returnValue(old);
    component.load();
    http.get.and.returnValue(of({ pageItems: [{ id: 9 }], totalFilteredRecords: 1 }));
    component.load(true);
    old.next({ pageItems: [{ id: 7 }], totalFilteredRecords: 1 });
    expect(component.rows[0].id).toBe(9);
    component.ngOnDestroy();
  });
  it('renders the real module table, date and registered outline icons', async () => {
    http.get.and.returnValue(
      of({
        pageItems: [
          {
            id: 7,
            username: 'Synthetic customer',
            maker: 'reviewer',
            action: 'CREATE',
            canDecide: true,
            submitted: '2026-12-06T12:00:00Z',
          },
        ],
        totalFilteredRecords: 1,
      }),
    );
    await TestBed.configureTestingModule({
      imports: [SelfServiceModule, RouterTestingModule, NoopAnimationsModule],
      providers: [
        { provide: HttpClient, useValue: http },
        { provide: AuthenticationService, useValue: auth },
      ],
    }).compileComponents();
    const fixture = TestBed.createComponent(TaskManagementComponent);
    fixture.detectChanges();
    expect(fixture.nativeElement.querySelector('tbody').textContent).toContain('Synthetic customer');
    expect(fixture.nativeElement.querySelector('tbody').textContent).toContain('06 Dec 2026');
    expect(fixture.nativeElement.querySelector('use[href$="#i-refresh"]')).not.toBeNull();
    fixture.destroy();
  });
});
