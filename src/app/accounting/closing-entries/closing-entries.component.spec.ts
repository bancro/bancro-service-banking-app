import { BehaviorSubject } from 'rxjs';
import { fakeAsync, tick } from '@angular/core/testing';
import { ClosingEntriesComponent } from './closing-entries.component';
describe('Native closing directory', () => {
  let component: ClosingEntriesComponent;
  let route: BehaviorSubject<any>;
  let rows: any[];
  let wizard: any;
  let popover: any;
  let router: any;
  beforeEach(() => {
    rows = Array.from({ length: 14 }, (_, i) => ({
      id: i + 1,
      officeId: (i % 2) + 1,
      officeName: 'Office ' + ((i % 2) + 1),
      closingDate: [2026, 12, i + 1],
      comments: 'Note ' + (i + 1),
      createdByUsername: 'tester',
    }));
    route = new BehaviorSubject({
      offices: [
        { id: 1, name: 'Office 1' },
        { id: 2, name: 'Office 2' },
      ],
      glAccountClosures: rows,
    });
    wizard = {};
    popover = { open: jasmine.createSpy() };
    router = { navigate: jasmine.createSpy() };
    component = new ClosingEntriesComponent({ data: route } as any, router, wizard, popover);
  });
  afterEach(() => component.ngOnDestroy());
  it('pages latest dates first and resets after search', () => {
    expect(component.visibleRows[0].id).toBe(14);
    component.next();
    expect(component.start).toBe(11);
    component.applyFilter('Note 14');
    expect(component.page).toBe(0);
    expect(component.visibleRows.map((x) => x.id)).toEqual([14]);
  });
  it('filters exact office IDs independently of note contents', () => {
    component.officeId = '1';
    component.applyFilter('');
    expect(component.filtered.length).toBe(7);
    expect(component.filtered.every((x) => x.officeId === 1)).toBe(true);
    component.sort('closingDate');
    expect(component.visibleRows[0].id).toBe(1);
  });
  it('preserves source dates and handles empty results', () => {
    expect(rows[0].closingDate).toEqual([2026, 12, 1]);
    component.applyFilter('not present');
    expect(component.start).toBe(0);
    expect(component.end).toBe(0);
    route.next({});
    expect(component.filtered).toEqual([]);
  });
  it('retains wizard navigation and cancels deferred popovers', fakeAsync(() => {
    component.nextStep();
    expect(wizard.showCreateJournalEntries).toBe(true);
    component.previousStep();
    expect(wizard.showClosingEntries).toBe(true);
    wizard.showClosingEntriesPage = true;
    component.ngAfterViewInit();
    component.ngOnDestroy();
    tick(201);
    expect(popover.open).not.toHaveBeenCalled();
  }));
});
