import { UntypedFormBuilder } from '@angular/forms';
import { Subject } from 'rxjs';
import { fakeAsync, tick } from '@angular/core/testing';
import { PeriodicAccrualsComponent } from './periodic-accruals/periodic-accruals.component';
import { CreateProvisioningEntryComponent } from './provisioning-entries/create-provisioning-entry/create-provisioning-entry.component';
import { DateAccountingActionDirective } from './date-accounting-action.directive';
for (const provisioning of [false, true]) {
  describe(provisioning ? 'Native provisioning request' : 'Native periodic accrual request', () => {
    let c: DateAccountingActionDirective;
    let closed: Subject<any>;
    let response: Subject<any>;
    let service: any;
    let dialog: any;
    let ref: any;
    let router: any;
    let grants: string[];
    beforeEach(() => {
      closed = new Subject();
      response = new Subject();
      grants = ['ALL_FUNCTIONS'];
      service = {
        createProvisioningEntry: jasmine.createSpy().and.returnValue(response),
        executePeriodicAccruals: jasmine.createSpy().and.returnValue(response),
      };
      router = { navigate: jasmine.createSpy() };
      ref = { afterClosed: () => closed, close: jasmine.createSpy() };
      dialog = { open: jasmine.createSpy().and.returnValue(ref) };
      const args: [any, any, any, any, any, any] = [
        new UntypedFormBuilder(),
        service,
        { businessDate: new Date(2026, 11, 3), language: { code: 'en' } },
        router,
        dialog,
        { getCredentials: () => ({ permissions: grants }) },
      ];
      c = provisioning ? new CreateProvisioningEntryComponent(...args) : new PeriodicAccrualsComponent(...args);
      c.ngOnInit();
    });
    afterEach(() => c.ngOnDestroy());
    it('uses the backend permission name for the operation', () => {
      grants = [provisioning ? 'CREATE_PROVISIONENTRIES' : 'EXECUTE_PERIODICACCRUALACCOUNTING'];
      expect(c.canSave).toBe(true);
      if (provisioning) {
        grants = ['CREATE_PROVISIONING_ENTRIES'];
        expect(c.canSave).toBe(false);
      }
    });
    function submitSpy() {
      return provisioning ? service.createProvisioningEntry : service.executePeriodicAccruals;
    }
    function confirm() {
      c.submit({} as any);
      closed.next(true);
      closed.complete();
    }
    it('starts at business date without opting into journal creation', () => {
      expect(c.form.value).toEqual({ date: '2026-12-03', createjournalentries: false });
      expect(c.validDate).toBe(true);
    });
    it('rejects missing, invalid, old and future dates', () => {
      for (const date of ['', '2026-02-30', '1999-12-31', '2026-12-04']) {
        c.form.get('date').setValue(date);
        c.submit({} as any);
      }
      expect(dialog.open).not.toHaveBeenCalled();
      expect(submitSpy()).not.toHaveBeenCalled();
    });
    it('checks permission before opening and again after confirmation', () => {
      grants = [];
      c.submit({} as any);
      expect(dialog.open).not.toHaveBeenCalled();
      grants = ['ALL_FUNCTIONS'];
      c.submit({} as any);
      grants = [];
      closed.next(true);
      expect(submitSpy()).not.toHaveBeenCalled();
    });
    it('opens one accessible review and cancellation does not submit', () => {
      c.submit({} as any);
      c.submit({} as any);
      expect(dialog.open).toHaveBeenCalledTimes(1);
      expect(dialog.open.calls.mostRecent().args[1].ariaLabel).toContain('Review');
      closed.next(undefined);
      expect(c.confirming).toBe(false);
      expect(submitSpy()).not.toHaveBeenCalled();
    });
    it('preserves date when keeping edits and does not mutate form values', () => {
      c.form.get('date').setValue('2026-12-02');
      c.submit({} as any);
      c.closeReview(false);
      expect(ref.close).toHaveBeenCalledWith(false);
      closed.next(false);
      expect(c.form.value.date).toBe('2026-12-02');
      expect(submitSpy()).not.toHaveBeenCalled();
    });
    it('sends the reviewed payload once and blocks duplicate requests', () => {
      const before = JSON.stringify(c.form.value);
      confirm();
      c.submit({} as any);
      c.cancel();
      expect(submitSpy()).toHaveBeenCalledTimes(1);
      expect(router.navigate).not.toHaveBeenCalled();
      const payload = submitSpy().calls.mostRecent().args[0];
      expect(payload.dateFormat).toBe('yyyy-MM-dd');
      expect(payload[provisioning ? 'date' : 'tillDate']).toBe('2026-12-03');
      expect(payload.createjournalentries).toBe(provisioning ? false : undefined);
      expect(JSON.stringify(c.form.value)).toBe(before);
    });
    it('keeps approval response distinct from completed processing', () => {
      confirm();
      response.next({ commandId: 4 });
      response.complete();
      expect(c.notice).toContain('Completion has not been confirmed');
      expect(router.navigate).not.toHaveBeenCalled();
      c.submit({} as any);
      expect(submitSpy()).toHaveBeenCalledTimes(1);
    });
    it('retains a rejected request for correction', () => {
      confirm();
      response.error({ status: 400 });
      expect(c.uncertain).toBe(false);
      expect(c.pending).toBe(false);
      expect(c.form.value.date).toBe('2026-12-03');
      expect(c.error).toContain('rejected');
    });
    it('blocks retry after server or network uncertainty', () => {
      confirm();
      response.error({ status: 503 });
      expect(c.uncertain).toBe(true);
      c.submit({} as any);
      expect(submitSpy()).toHaveBeenCalledTimes(1);
      c.cancel();
      expect(router.navigate).toHaveBeenCalled();
    });
    it('preserves the draft and blocks retry after timeout', fakeAsync(() => {
      confirm();
      tick(30001);
      expect(c.uncertain).toBe(true);
      expect(c.pending).toBe(false);
      expect(c.form.value.date).toBe('2026-12-03');
    }));
    it('cancels late responses and closes review on teardown', () => {
      c.submit({} as any);
      c.ngOnDestroy();
      closed.next(true);
      expect(ref.close).toHaveBeenCalled();
      expect(submitSpy()).not.toHaveBeenCalled();
    });
    it('returns without calling the operation on cancel', () => {
      c.cancel();
      expect(router.navigate).toHaveBeenCalledWith([provisioning ? '/accounting/provisioning-entries' : '/accounting']);
      expect(submitSpy()).not.toHaveBeenCalled();
    });
    if (provisioning) {
      it('preserves an explicit journal choice and opens only confirmed resources', () => {
        c.form.get('createjournalentries').setValue(true);
        confirm();
        expect(submitSpy().calls.mostRecent().args[0].createjournalentries).toBe(true);
        response.next({ resourceId: 17 });
        response.complete();
        expect(router.navigate).toHaveBeenCalledWith(['/accounting/provisioning-entries/view', 17]);
      });
      it('rejects malformed journal creation values', () => {
        c.form.get('createjournalentries').setValue('true');
        c.submit({} as any);
        expect(dialog.open).not.toHaveBeenCalled();
      });
    }
  });
}
