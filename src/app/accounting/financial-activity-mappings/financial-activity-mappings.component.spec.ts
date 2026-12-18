import { BehaviorSubject } from 'rxjs';
import { fakeAsync, tick } from '@angular/core/testing';
import { FinancialActivityMappingsComponent } from './financial-activity-mappings.component';
describe('Native activity mapping directory', () => {
  let component: FinancialActivityMappingsComponent;
  let route: BehaviorSubject<any>;
  let rows: any[];
  let wizard: any;
  let popover: any;
  let router: any;
  beforeEach(() => {
    rows = Array.from({ length: 14 }, (_, i) => ({
      id: i + 1,
      financialActivityData: { name: 'Activity ' + (i + 1) },
      glAccountData: { name: 'Account ' + (i + 1), glCode: 'QA' + (i + 1) },
    }));
    route = new BehaviorSubject({ financialActivityAccounts: rows });
    wizard = {};
    popover = { open: jasmine.createSpy() };
    router = { navigate: jasmine.createSpy() };
    component = new FinancialActivityMappingsComponent({ data: route } as any, router, wizard, popover);
  });
  afterEach(() => component.ngOnDestroy());
  it('searches names and codes and resets pagination', () => {
    component.next();
    expect(component.start).toBe(11);
    component.applyFilter('QA14');
    expect(component.filtered.length).toBe(1);
    expect(component.page).toBe(0);
    expect(component.visibleRows[0].id).toBe(14);
  });
  it('handles absent nested records and preserves source values', () => {
    route.next({ financialActivityAccounts: [{ id: 2 }] });
    expect(component.visibleRows[0].accountName).toBe('—');
    expect(rows[0].financialActivityData.name).toBe('Activity 1');
    component.sort('accountCode');
    expect(component.visibleRows.length).toBe(1);
  });
  it('retains wizard navigation', () => {
    component.nextStep();
    expect(wizard.showMigrateOpeningBalances).toBe(true);
    expect(router.navigate).toHaveBeenCalledWith(['/accounting']);
    component.previousStep();
    expect(wizard.showAccountsLinked).toBe(true);
  });
  it('cancels queued wizard popovers on teardown', fakeAsync(() => {
    wizard.showAccountsLinkedPage = true;
    component.ngAfterViewInit();
    component.ngOnDestroy();
    tick(201);
    expect(popover.open).not.toHaveBeenCalled();
  }));
});
