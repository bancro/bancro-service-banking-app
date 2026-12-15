import { ComponentFixture, TestBed } from "@angular/core/testing";
import { ActivatedRoute, Router } from "@angular/router";
import { MatDialog } from "@angular/material/dialog";
import { of, Subject, throwError } from "rxjs";
import { SharedModule } from "app/shared/shared.module";
import { AuthenticationService } from "app/core/authentication/authentication.service";
import { SettingsService } from "app/settings/settings.service";
import { TasksService } from "../../tasks.service";
import { CheckerInboxComponent } from "./checker-inbox.component";

describe("CheckerInboxComponent", () => {
  let component: CheckerInboxComponent;
  let fixture: ComponentFixture<CheckerInboxComponent>;
  let tasks: any;
  let dialog: any;
  let confirmed: Subject<any>;
  let permissions: string[];
  let rows: any[];
  beforeEach(async () => {
    rows = Array.from({ length: 12 }, (_, index) => ({
      id: index + 1,
      actionName: "UPDATE",
      entityName: "CONFIGURATION",
      maker: "Synthetic maker " + index,
      processingResult: "Pending",
      madeOnDate: [2026, 12, 8],
    }));
    permissions = ["UPDATE_CONFIGURATION_CHECKER"];
    confirmed = new Subject();
    tasks = {
      getMakerCheckerData: jasmine.createSpy("search").and.returnValue(of(rows)),
      executeMakerCheckerAction: jasmine.createSpy("decision").and.returnValue(of({})),
      getCheckerInboxDetail: jasmine
        .createSpy("audit")
        .and.callFake((id: number) => of({ id, processingResult: "Processed" })),
      deleteMakerChecker: jasmine.createSpy("delete").and.callFake((id: number) => of({ commandId: id })),
    };
    dialog = { open: jasmine.createSpy("open").and.returnValue({ afterClosed: () => confirmed, close: () => {} }) };
    await TestBed.configureTestingModule({
      declarations: [CheckerInboxComponent],
      imports: [SharedModule],
      providers: [
        {
          provide: ActivatedRoute,
          useFactory: (router: Router) => ({
            ...router.routerState.root,
            data: of({
              makerCheckerResource: rows,
              makerCheckerTemplate: { actionNames: ["UPDATE"], entityNames: ["CONFIGURATION"] },
            }),
          }),
          deps: [Router],
        },
        { provide: AuthenticationService, useValue: { getCredentials: () => ({ permissions }) } },
        { provide: SettingsService, useValue: { language: { code: "en" }, dateFormat: "dd MMMM yyyy" } },
        { provide: TasksService, useValue: tasks },
        { provide: MatDialog, useValue: dialog },
      ],
      errorOnUnknownElements: true,
      errorOnUnknownProperties: true,
    }).compileComponents();
    fixture = TestBed.createComponent(CheckerInboxComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });
  it("should create a real native grid with ten rows by default", () => {
    expect(component).toBeTruthy();
    expect(fixture.nativeElement.querySelectorAll("tbody tr").length).toBe(10);
    expect(fixture.nativeElement.querySelector("mifosx-pagination")).toBeTruthy();
  });
  it("keeps filters and refresh visible for an empty inbox", () => {
    component.rows = [];
    fixture.detectChanges();
    expect(fixture.nativeElement.textContent).toContain("No pending requests");
    expect(fixture.nativeElement.querySelector('input[type="date"]')).toBeTruthy();
  });
  it("uses the correct API end-date parameter with an inclusive day boundary", () => {
    component.filters.makerDateTimeFrom = "2026-12-01";
    component.filters.makerDateTimeTo = "2026-12-08";
    component.search();
    const query = tasks.getMakerCheckerData.calls.mostRecent().args[0];
    expect(query.makerDateTimeFrom).toBe("2026-12-01");
    expect(query.makerDateTimeTo).toBe("2026-12-08");
    expect(query.makerDateTimeto).toBeUndefined();
  });
  for (const invalid of [
    { makerDateTimeFrom: "2026-02-30" },
    { makerDateTimeFrom: "2026-12-09", makerDateTimeTo: "2026-12-08" },
    { resourceId: "-1" },
    { actionName: "UNKNOWN" },
    { entityName: "UNKNOWN" },
  ]) {
    it("rejects invalid filter " + JSON.stringify(invalid), () => {
      component.filters = { ...component.filters, ...invalid };
      component.search();
      expect(tasks.getMakerCheckerData).not.toHaveBeenCalled();
      expect(component.error.length).toBeGreaterThan(0);
    });
  }
  it("retains filters on a failed refresh and supports retry", () => {
    tasks.getMakerCheckerData.and.returnValue(throwError(() => ({ status: 500 })));
    component.filters.resourceId = "8";
    component.search();
    expect(component.filters.resourceId).toBe("8");
    expect(component.loading).toBe(false);
    expect(component.error).toContain("kept");
  });
  it("selects only eligible requests on the visible page", () => {
    rows[0].entityName = "ROLE";
    component.togglePage();
    expect(component.selected.size).toBe(9);
    expect(component.selected.has(11)).toBe(false);
    expect(component.selected.has(1)).toBe(false);
  });
  it("clears selections when filtering and resets pagination", () => {
    component.toggle(rows[0]);
    component.pageIndex = 1;
    component.filter = "maker 11";
    component.applyFilter();
    expect(component.selected.size).toBe(0);
    expect(component.pageRows.length).toBe(1);
    expect(component.pageIndex).toBe(0);
  });
  it("does not submit dismissed confirmation dialogs", () => {
    component.toggle(rows[0]);
    component.review("approve", null);
    confirmed.next(undefined);
    expect(tasks.executeMakerCheckerAction).not.toHaveBeenCalled();
    expect(component.confirming).toBe(false);
  });
  it("rechecks scoped permission before sending a decision", () => {
    component.toggle(rows[0]);
    component.review("approve", null);
    permissions = [];
    confirmed.next(true);
    expect(tasks.executeMakerCheckerAction).not.toHaveBeenCalled();
  });
  it("blocks duplicate dialogs and overlapping requests", () => {
    tasks.executeMakerCheckerAction.and.returnValue(new Subject());
    component.toggle(rows[0]);
    component.review("approve", null);
    component.review("approve", null);
    expect(dialog.open.calls.count()).toBe(1);
    confirmed.next(true);
    component.review("approve", null);
    expect(tasks.executeMakerCheckerAction.calls.count()).toBe(1);
  });
  it("stops a partial batch and keeps failed and unattempted requests selected", () => {
    [rows[0], rows[1], rows[2]].forEach((row) => component.toggle(row));
    tasks.executeMakerCheckerAction.and.callFake((id: number) =>
      id === 2 ? throwError(() => ({ status: 500 })) : of({}),
    );
    component.review("approve", null);
    confirmed.next(true);
    expect(tasks.executeMakerCheckerAction.calls.count()).toBe(2);
    expect(component.rows.some((row) => row.id === 1)).toBe(false);
    expect(Array.from(component.selected)).toEqual([2, 3]);
    expect(component.uncertain).toBe(true);
    expect(component.error).toContain("1 request(s) confirmed");
  });
  it("does not continue a batch after the audit outcome is unconfirmed", () => {
    [rows[0], rows[1]].forEach((row) => component.toggle(row));
    tasks.getCheckerInboxDetail.and.returnValue(of({ id: 99, processingResult: "Processed" }));
    component.review("approve", null);
    confirmed.next(true);
    expect(tasks.executeMakerCheckerAction.calls.count()).toBe(1);
    expect(component.uncertain).toBe(true);
    expect(component.selected.size).toBe(2);
  });
  it("confirms rejection and removes only completed rows", () => {
    component.toggle(rows[0]);
    tasks.getCheckerInboxDetail.and.returnValue(of({ id: 1, processingResult: "Rejected" }));
    component.review("reject", null);
    confirmed.next(true);
    expect(tasks.executeMakerCheckerAction).toHaveBeenCalledWith(1, "reject");
    expect(component.notice).toContain("1 request(s) rejected");
  });
  it("confirms deletion using the returned command ID", () => {
    component.toggle(rows[0]);
    component.review("delete", null);
    confirmed.next(true);
    expect(tasks.deleteMakerChecker).toHaveBeenCalledWith(1);
    expect(component.notice).toContain("1 request(s) deleted");
  });
  it("does not make any request without an eligible selection", () => {
    component.review("approve", null);
    expect(dialog.open).not.toHaveBeenCalled();
  });
  describe("pending journal approvals", () => {
    beforeEach(() => {
      component.journalApprovals = true;
      permissions = ["CREATE_JOURNALENTRY_CHECKER"];
      component.makerCheckerTemplate = {
        actionNames: ["CREATE", "UPDATE"],
        entityNames: ["JOURNALENTRY", "CONFIGURATION"],
      };
      component.rows = [
        {
          id: 21,
          actionName: "CREATE",
          entityName: "JOURNALENTRY",
          processingResult: "Awaiting approval",
          maker: "Journal maker",
        },
        {
          id: 22,
          actionName: "CREATE",
          entityName: "JOURNALENTRY",
          processingResult: "Pending",
          maker: "Journal maker",
        },
        { id: 23, actionName: "CREATE", entityName: "JOURNALENTRY", processingResult: "Processed" },
        rows[0],
      ];
      tasks.getMakerCheckerData.and.callFake(() => of(component.rows));
    });
    it("shows only unposted journal creations and explains the posting action", () => {
      fixture.detectChanges();
      expect(component.filteredRows.map((row) => row.id)).toEqual([21, 22]);
      expect(fixture.nativeElement.textContent).toContain("Pending journal approvals");
      expect(fixture.nativeElement.textContent).toContain("Approve and post selected");
      component.togglePage();
      expect(Array.from(component.selected)).toEqual([21, 22]);
    });
    it("keeps the journal scope on reset and cannot search another entity", () => {
      component.filters.entityName = "CONFIGURATION";
      component.filters.actionName = "UPDATE";
      component.search();
      expect(tasks.getMakerCheckerData.calls.mostRecent().args[0]).toEqual(
        jasmine.objectContaining({ entityName: "JOURNALENTRY", actionName: "CREATE" }),
      );
      component.reset();
      expect(component.filters.entityName).toBe("JOURNALENTRY");
      expect(component.filters.actionName).toBe("CREATE");
    });
    it("approves selected existing journals sequentially and verifies each audit outcome", () => {
      const first = new Subject();
      tasks.executeMakerCheckerAction.and.callFake((id: number) => (id === 21 ? first : of({})));
      component.togglePage();
      component.review("approve", null);
      confirmed.next(true);
      expect(tasks.executeMakerCheckerAction.calls.allArgs()).toEqual([[21, "approve"]]);
      first.next({});
      first.complete();
      expect(tasks.executeMakerCheckerAction.calls.allArgs()).toEqual([
        [21, "approve"],
        [22, "approve"],
      ]);
      expect(tasks.getCheckerInboxDetail.calls.allArgs()).toEqual([[21], [22]]);
      expect(component.notice).toContain("2 request(s) approved");
      expect(component.selected.size).toBe(0);
      expect(component.filteredRows.length).toBe(0);
    });
    it("does not repost a processed journal even with a stale selection", () => {
      component.selected.add(23);
      component.review("approve", null);
      expect(dialog.open).not.toHaveBeenCalled();
      expect(tasks.executeMakerCheckerAction).not.toHaveBeenCalled();
    });
  });
});
