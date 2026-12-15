import { ComponentFixture, TestBed } from "@angular/core/testing";
import { of, Subject, throwError } from "rxjs";
import { SharedModule } from "../shared.module";
import { ApplicationDraftsComponent } from "./application-drafts.component";
import { ApplicationDraftsService } from "./application-drafts.service";
import { FormControl, FormGroup } from "@angular/forms";
import { DraftRestoreError, restoreApplicationForm, requireCurrentProduct } from "./application-draft-forms";

describe("Application drafts", () => {
  let fixture: ComponentFixture<ApplicationDraftsComponent>;
  let component: ApplicationDraftsComponent;
  let service: any;
  const id = "5f7e1017-19d1-445c-80bf-123456789abc";
  beforeEach(async () => {
    service = {
      list: jasmine.createSpy().and.returnValue(of({ items: [], total: 0 })),
      save: jasmine.createSpy().and.returnValue(of({ id, revision: 1 })),
      get: jasmine
        .createSpy()
        .and.returnValue(
          of({
            id,
            revision: 2,
            title: "Saved loan",
            step: 2,
            state: { details: { submittedOnDate: { calendarDate: [2026, 12, 4] } } },
          }),
        ),
      discard: jasmine.createSpy().and.returnValue(of({ deleted: true })),
    };
    await TestBed.configureTestingModule({
      imports: [SharedModule],
      providers: [{ provide: ApplicationDraftsService, useValue: service }],
      errorOnUnknownElements: true,
      errorOnUnknownProperties: true,
    }).compileComponents();
    fixture = TestBed.createComponent(ApplicationDraftsComponent);
    component = fixture.componentInstance;
    component.scope = { workflow: "loan", context: "client", entityId: 12 };
    component.capture = () => ({
      step: 2,
      state: { details: { submittedOnDate: new Date(2026, 11, 4) }, terms: { principalAmount: 12345.67 } },
    });
    component.restore = jasmine.createSpy().and.returnValue(Promise.resolve());
    fixture.detectChanges();
    await fixture.whenStable();
  });
  it("renders an icon-labelled save action and a private draft list", () => {
    expect(fixture.nativeElement.querySelector("button.bc-button-primary").textContent).toContain("Save progress");
    expect(fixture.nativeElement.querySelector("button.bc-button-primary mifosx-bancro-icon")).toBeTruthy();
    expect(fixture.nativeElement.textContent).toContain("Private to your sign-in");
  });
  it("persists the last step, exact numeric value and calendar date", async () => {
    await component.save();
    const body = service.save.calls.mostRecent().args[2];
    expect(body.step).toBe(2);
    expect(body.state.terms.principalAmount).toBe(12345.67);
    expect(body.state.details.submittedOnDate).toEqual({ calendarDate: [2026, 12, 4] });
    expect(component.id).toBe(id);
    expect(component.revision).toBe(1);
  });
  it("does not overwrite the current form until resume is confirmed", async () => {
    component.choose({ id, revision: 1 });
    expect(component.restore).not.toHaveBeenCalled();
    component.cancel();
    expect(service.get).not.toHaveBeenCalled();
    component.choose({ id, revision: 1 });
    await component.confirm();
    const saved = (component.restore as jasmine.Spy).calls.mostRecent().args[0];
    expect(saved.state.details.submittedOnDate).toEqual(new Date(2026, 11, 4));
    expect(component.revision).toBe(2);
  });
  it("retains entered data and old revision after a concurrent-save conflict", async () => {
    component.id = id;
    component.revision = 3;
    component.title = "Unsaved edits";
    service.save.and.returnValue(throwError({ status: 409 }));
    await component.save();
    expect(component.revision).toBe(3);
    expect(component.title).toBe("Unsaved edits");
    expect(component.error).toContain("another session");
    expect(component.restore).not.toHaveBeenCalled();
  });
  it("blocks overlapping save requests", async () => {
    const pending = new Subject();
    service.save.and.returnValue(pending);
    const first = component.save();
    await component.save();
    expect(service.save.calls.count()).toBe(1);
    pending.next({ id, revision: 1 });
    pending.complete();
    await first;
  });
  it('prevents draft mutations while an account submission is in flight', async () => {
    component.locked = true;
    await component.save();
    component.choose({ id, revision: 2 });
    expect(service.save).not.toHaveBeenCalled();
    expect(component.candidate).toBeUndefined();
  });
  it("keeps the previous draft identity if restoring unavailable product data fails", async () => {
    component.id = "previous";
    component.revision = 4;
    component.restore = () => Promise.reject(new Error("Unavailable product"));
    component.choose({ id, revision: 2 });
    await component.confirm();
    expect(component.id).toBe("previous");
    expect(component.revision).toBe(4);
    expect(component.error).toContain("Resuming");
  });
  it("discards only the confirmed draft revision and does not clear the form", async () => {
    component.choose({ id, revision: 5 }, true);
    await component.confirm();
    expect(service.discard).toHaveBeenCalledWith(component.scope, id, 5);
    expect(component.restore).not.toHaveBeenCalled();
  });
  it("identifies an unavailable product without replacing the current form", async () => {
    component.restore = () => Promise.reject(new DraftRestoreError("Product: choose an available product."));
    component.choose({ id, revision: 2 });
    await component.confirm();
    expect(component.error).toContain("Product: choose an available product");
    expect(component.error).toContain("current entries have been kept");
    expect(component.id).toBe("");
  });
  it("preserves current product restrictions when restoring values", () => {
    const form = new FormGroup({
      principal: new FormControl(100),
      currency: new FormControl({ value: "NGN", disabled: true }),
    });
    restoreApplicationForm(form, { principal: 12345.67, currency: "USD", removedField: "old" });
    expect(form.getRawValue()).toEqual({ principal: 12345.67, currency: "NGN" });
    expect(form.dirty).toBe(true);
    expect(() => requireCurrentProduct([{ id: 1 }], 2)).toThrow();
  });
  it('removes only the submitted draft revision before navigating', async () => {
    component.id = id; component.revision = 3;
    const navigate = jasmine.createSpy();
    await component.finishSubmission(navigate);
    expect(service.discard).toHaveBeenCalledWith(component.scope, id, 3);
    expect(navigate).toHaveBeenCalledTimes(1);
    expect(component.submitted).toBe(true);
    await component.save();
    expect(service.save).not.toHaveBeenCalled();
  });
  it('retries only cleanup after an accepted submission and preserves newer draft versions', async () => {
    component.id = id; component.revision = 3;
    const navigate = jasmine.createSpy();
    service.discard.and.returnValue(throwError({ status: 409 }));
    await component.finishSubmission(navigate);
    expect(navigate).not.toHaveBeenCalled();
    expect(component.error).toContain('newer draft');
    expect(component.id).toBe(id);
    component.choose({ id, revision: 4 });
    expect(component.candidate).toBeUndefined();
    service.discard.and.returnValue(of({ deleted: true }));
    await component.retrySubmittedCleanup();
    expect(navigate).toHaveBeenCalledTimes(1);
    expect(service.save).not.toHaveBeenCalled();
  });
});
