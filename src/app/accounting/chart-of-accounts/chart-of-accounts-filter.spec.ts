import { BehaviorSubject, of } from "rxjs";
import { ChartOfAccountsComponent } from "./chart-of-accounts.component";

describe("Chart of accounts directory filters", () => {
  let component: ChartOfAccountsComponent;
  beforeEach(() => {
    const accounts = [
      { id: 1, name: "Cash control", glCode: "100100", type: { value: "Asset" } },
      { id: 2, name: "Customer liability", glCode: "200100", type: { value: "Liability" } },
    ];
    component = new ChartOfAccountsComponent(
      { initialize: () => {}, treeDataChange: new BehaviorSubject([{ name: "Accounts", children: [] }]) } as any,
      { data: of({ chartOfAccounts: accounts }) } as any,
      {} as any,
      {} as any,
      {} as any,
    );
    component.ngOnInit();
  });
  it("finds a pasted GL code and restores all rows when cleared", () => {
    component.applyFilter(" 200100 ");
    expect(component.tableDataSource.filteredData.map((a) => a.id)).toEqual([2]);
    component.applyFilter("");
    expect(component.tableDataSource.filteredData.length).toBe(2);
  });
  it("matches names case insensitively and excludes unrelated metadata", () => {
    component.applyFilter("CASH");
    expect(component.tableDataSource.filteredData.map((a) => a.id)).toEqual([1]);
    component.applyFilter("asset");
    expect(component.tableDataSource.filteredData.length).toBe(0);
  });
});
