import { BehaviorSubject } from 'rxjs';
import { AccountingRulesComponent } from './accounting-rules.component';
describe('Native accounting rule directory', () => {
  let component: AccountingRulesComponent;
  let route: BehaviorSubject<any>;
  let rows: any[];
  beforeEach(() => {
    rows = Array.from({ length: 27 }, (_, i) => ({
      id: i + 1,
      name: 'Rule ' + (i + 1),
      officeName: i % 2 ? 'Branch' : 'Head Office',
      debitTags: [{ tag: { id: 3, name: 'Debit tag' } }],
      creditAccounts: [{ id: 8, name: 'Credit', glCode: 'C' }],
    }));
    route = new BehaviorSubject({ accountingRules: rows });
    component = new AccountingRulesComponent({ data: route } as any);
  });
  afterEach(() => component.ngOnDestroy());
  it('keeps source tag associations intact and shows all account names', () => {
    expect(rows[0].debitTags).toEqual([{ tag: { id: 3, name: 'Debit tag' } }]);
    expect(component.rows[0].debitText).toBe('Debit tag');
    expect(component.rows[0].creditText).toBe('C · Credit');
  });
  it('pages matching rows and resets the page after filtering', () => {
    component.next();
    expect(component.start).toBe(11);
    component.applyFilter('branch');
    expect(component.page).toBe(0);
    expect(component.filtered.length).toBe(13);
    component.next();
    expect(component.visibleRows.length).toBe(3);
    component.next();
    expect(component.page).toBe(1);
    component.changePageSize('25');
    expect(component.visibleRows.length).toBe(13);
  });
  it('sorts safely with missing account arrays and retains numeric name order', () => {
    expect(component.visibleRows[1].name).toBe('Rule 2');
    route.next({ accountingRules: [{ id: 30, name: 'Empty' }] });
    component.sort('debitText');
    expect(component.visibleRows[0].debitText).toBe('—');
  });
  it('handles no matches and route reuse without duplicated data', () => {
    component.applyFilter('missing');
    expect(component.start).toBe(0);
    expect(component.end).toBe(0);
    route.next({ accountingRules: [] });
    expect(component.rows.length).toBe(0);
    expect(component.visibleRows.length).toBe(0);
  });
});
