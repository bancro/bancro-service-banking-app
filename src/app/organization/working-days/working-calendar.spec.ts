import { fakeAsync, tick } from '@angular/core/testing';
import { of, Subject, BehaviorSubject } from 'rxjs';
import { WorkingDaysComponent } from './working-days.component';

describe('Working calendar administration', () => {
  let c: WorkingDaysComponent;
  let service: any;
  let dialog: any;
  let router: any;
  let guide: any;
  let grants: string[];
  let close: Subject<any>;
  let save: Subject<any>;
  let data: any;
  beforeEach(() => {
    data = {
      recurrence: 'FREQ=WEEKLY;INTERVAL=1;BYDAY=MO,TU,WE,TH,FR',
      repaymentRescheduleType: { id: 2 },
      extendTermForDailyRepayments: false,
      extendTermForRepaymentsOnHolidays: true,
      repaymentRescheduleOptions: [
        { id: 1, value: 'same day' },
        { id: 2, value: 'next working day' },
      ],
    };
    close = new Subject();
    save = new Subject();
    grants = ['UPDATE_WORKINGDAYS'];
    service = {
      getWorkingDays: jasmine.createSpy().and.returnValue(of(data)),
      updateWorkingDays: jasmine.createSpy().and.returnValue(save),
    };
    dialog = { open: jasmine.createSpy().and.returnValue({ afterClosed: () => close, close: jasmine.createSpy() }) };
    router = { navigate: jasmine.createSpy() };
    guide = {};
    c = new WorkingDaysComponent(
      { data: new BehaviorSubject({ workingDays: data }) } as any,
      service,
      router,
      dialog,
      { getCredentials: () => ({ permissions: grants }) } as any,
      guide,
      { language: { code: 'en' } } as any,
    );
    c.ngOnInit();
  });
  afterEach(() => c.ngOnDestroy());
  function change(): void {
    c.toggle('SA', true);
  }
  it('parses the saved week into independent draft values', () => {
    expect(c.draft.days).toEqual(['MO', 'TU', 'WE', 'TH', 'FR']);
    change();
    expect(c.saved.days.length).toBe(5);
    expect(data.recurrence).not.toContain('SA');
  });
  it('accepts reordered weekly fields and legacy trailing comma', () => {
    c.accept({ ...data, recurrence: 'BYDAY=FR,MO,;FREQ=WEEKLY;INTERVAL=1' });
    expect(c.loaded).toBe(true);
    expect(c.draft.days).toEqual(['MO', 'FR']);
  });
  it('rejects unsupported rules rather than silently rewriting them', () => {
    for (const rule of [
      'FREQ=MONTHLY;INTERVAL=1;BYDAY=MO',
      'FREQ=WEEKLY;INTERVAL=2;BYDAY=MO',
      'FREQ=WEEKLY;INTERVAL=1;BYDAY=MO;COUNT=3',
      'FREQ=WEEKLY;INTERVAL=1;BYDAY=XX',
      'FREQ=WEEKLY;INTERVAL=1;BYDAY=MO,MO',
      'FREQ=WEEKLY;INTERVAL=1;BYDAY=',
      'FREQ=WEEKLY;FREQ=WEEKLY;INTERVAL=1;BYDAY=MO',
    ]) {
      c.accept({ ...data, recurrence: rule });
      expect(c.loaded).toBe(false);
    }
  });
  it('rejects incomplete policy metadata', () => {
    for (const value of [
      undefined,
      {},
      { ...data, repaymentRescheduleOptions: [] },
      { ...data, repaymentRescheduleType: { id: 99 } },
      { ...data, extendTermForDailyRepayments: 'false' },
    ]) {
      c.accept(value);
      expect(c.loaded).toBe(false);
    }
  });
  it('requires at least one working day', () => {
    for (const day of [...c.draft.days]) {
      c.toggle(day, false);
    }
    expect(c.valid).toBe(false);
    c.review(null);
    expect(dialog.open).not.toHaveBeenCalled();
  });
  it('serializes recurrence without a trailing comma', () => {
    change();
    expect(c.payload().recurrence).toBe('FREQ=WEEKLY;INTERVAL=1;BYDAY=MO,TU,WE,TH,FR,SA');
  });
  it('always includes recurrence required by the API and only changed policy fields', () => {
    c.draft.extend = true;
    expect(c.payload()).toEqual({ recurrence: data.recurrence, locale: 'en', extendTermForDailyRepayments: true });
    expect(c.payload().extendTermForRepaymentsOnHolidays).toBeUndefined();
  });
  it('preserves false when disabling extension', () => {
    c.accept({ ...data, extendTermForDailyRepayments: true });
    c.draft.extend = false;
    expect(c.payload().extendTermForDailyRepayments).toBe(false);
  });
  it('preserves exact saved recurrence for policy-only changes', () => {
    c.accept({ ...data, recurrence: 'BYDAY=MO,FR;INTERVAL=1;FREQ=WEEKLY' });
    c.draft.reschedule = 1;
    expect(c.payload().recurrence).toBe('BYDAY=MO,FR;INTERVAL=1;FREQ=WEEKLY');
  });
  it('requires the exact permission and known day codes', () => {
    grants = ['UPDATE_HOLIDAY'];
    change();
    expect(c.dirty).toBe(false);
    grants = ['ALL_FUNCTIONS'];
    c.toggle('XX', true);
    expect(c.dirty).toBe(false);
    change();
    expect(c.dirty).toBe(true);
  });
  it('validates reschedule and boolean values', () => {
    c.draft.reschedule = 99;
    expect(c.valid).toBe(false);
    c.draft.reschedule = 1;
    (c.draft as any).extend = 'false';
    expect(c.valid).toBe(false);
  });
  it('discards changes without a save', () => {
    change();
    c.draft.reschedule = 1;
    c.discard();
    expect(c.draft).toEqual(c.saved);
    expect(service.updateWorkingDays).not.toHaveBeenCalled();
  });
  it('requires a real change before review', () => {
    c.review(null);
    expect(dialog.open).not.toHaveBeenCalled();
  });
  it('cancels review without submitting', () => {
    change();
    c.review(null);
    close.next(undefined);
    expect(service.updateWorkingDays).not.toHaveBeenCalled();
    expect(c.dirty).toBe(true);
  });
  it('rechecks permission after review', () => {
    change();
    c.review(null);
    grants = [];
    close.next(true);
    expect(service.updateWorkingDays).not.toHaveBeenCalled();
  });
  it('rejects a changed draft after review', () => {
    change();
    c.review(null);
    c.draft.extend = true;
    close.next(true);
    expect(service.updateWorkingDays).not.toHaveBeenCalled();
  });
  it('rejects changed policy definitions after review', () => {
    change();
    c.review(null);
    c.options[0].value = 'Changed';
    close.next(true);
    expect(service.updateWorkingDays).not.toHaveBeenCalled();
  });
  it('rejects changed baseline after review', () => {
    change();
    c.review(null);
    c.saved.reschedule = 1;
    close.next(true);
    expect(service.updateWorkingDays).not.toHaveBeenCalled();
  });
  it('sends the reviewed recurrence once without optimistic saved state', () => {
    change();
    c.review(null);
    c.review(null);
    close.next(true);
    c.review(null);
    expect(dialog.open).toHaveBeenCalledTimes(1);
    expect(service.updateWorkingDays).toHaveBeenCalledTimes(1);
    expect(service.updateWorkingDays).toHaveBeenCalledWith({
      recurrence: 'FREQ=WEEKLY;INTERVAL=1;BYDAY=MO,TU,WE,TH,FR,SA',
      locale: 'en',
    });
    expect(c.saved.days.length).toBe(5);
  });
  it('blocks draft edits, refresh and navigation while pending', () => {
    change();
    c.review(null);
    close.next(true);
    c.toggle('SU', true);
    c.discard();
    c.refresh();
    c.back();
    expect(c.draft.days.length).toBe(6);
    expect(service.getWorkingDays).not.toHaveBeenCalled();
    expect(router.navigate).not.toHaveBeenCalled();
  });
  it('marks queued commands as awaiting approval', () => {
    change();
    c.review(null);
    close.next(true);
    save.next({ commandId: 4 });
    expect(c.notice).toContain('approval');
    expect(c.saved.days.length).toBe(5);
  });
  it('requires readback after acceptance', () => {
    change();
    c.review(null);
    close.next(true);
    save.next({ resourceId: 1 });
    save.complete();
    expect(c.notice).toContain('Refresh');
    c.refresh();
    expect(c.notice).toBe('');
    expect(c.draft.days.length).toBe(5);
  });
  it('retains a rejected draft for correction', () => {
    change();
    c.review(null);
    close.next(true);
    save.error({ status: 400 });
    expect(c.uncertain).toBe(false);
    expect(c.draft.days.length).toBe(6);
  });
  it('does not blindly retry an uncertain save', () => {
    change();
    c.review(null);
    close.next(true);
    save.error({ status: 0 });
    c.review(null);
    expect(c.uncertain).toBe(true);
    expect(service.updateWorkingDays).toHaveBeenCalledTimes(1);
  });
  it('times out stalled saves', fakeAsync(() => {
    change();
    c.review(null);
    close.next(true);
    tick(30001);
    expect(c.pending).toBe(false);
    expect(c.uncertain).toBe(true);
  }));
  it('does not overwrite an unsaved draft on refresh', () => {
    change();
    c.refresh();
    expect(service.getWorkingDays).not.toHaveBeenCalled();
  });
  it('does not clear uncertainty on malformed readback', () => {
    c.uncertain = true;
    service.getWorkingDays.and.returnValue(of({}));
    c.refresh();
    expect(c.uncertain).toBe(true);
    expect(c.loaded).toBe(false);
  });
  it('times out stalled reads', fakeAsync(() => {
    service.getWorkingDays.and.returnValue(new Subject());
    c.refresh();
    tick(30001);
    expect(c.loading).toBe(false);
    expect(c.loaded).toBe(false);
  }));
  it('continues guided setup without missing popover anchors', () => {
    guide.showDefineWorkingDays = true;
    c.continueSetup();
    expect(guide.showDatatables).toBe(true);
    expect(guide.showDefineWorkingDays).toBe(false);
    expect(router.navigate).toHaveBeenCalledWith(['/system']);
  });
  it('closes review on destroy', () => {
    change();
    c.review(null);
    c.ngOnDestroy();
    close.next(true);
    expect(service.updateWorkingDays).not.toHaveBeenCalled();
  });
});
