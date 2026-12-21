import { of, Subject } from 'rxjs';
import { UntypedFormBuilder } from '@angular/forms';
import { UndoClientTransferComponent } from './undo-client-transfer/undo-client-transfer.component';
import { RejectClientTransferComponent } from './reject-client-transfer/reject-client-transfer.component';

for (const [Component, command] of [
  [UndoClientTransferComponent, 'withdrawTransfer'],
  [RejectClientTransferComponent, 'rejectTransfer'],
] as const) {
  describe(command + ' defect regression', () => {
    let component: any, response: Subject<any>, service: any, router: any, snack: any, form: any;
    beforeEach(() => {
      response = new Subject();
      service = { executeClientCommand: jasmine.createSpy().and.returnValue(response) };
      router = { navigate: jasmine.createSpy() };
      snack = { open: jasmine.createSpy() };
      component = new Component(
        new UntypedFormBuilder(),
        service,
        {} as any,
        {} as any,
        { data: of({ clientActionData: '2026-12-01' }), parent: { snapshot: { params: { clientId: 564 } } } } as any,
        router,
        snack,
      );
      component.ngOnInit();
      form = component.undoClientTransferForm || component.rejectClientTransferForm;
      form.get('note').setValue('Synthetic transfer correction');
    });
    it('sends only supported fields, prevents double submission and reports completion', () => {
      component.submit();
      component.submit();
      expect(service.executeClientCommand).toHaveBeenCalledWith(564, command, {
        note: 'Synthetic transfer correction',
      });
      response.next({ resourceId: 564 });
      expect(snack.open.calls.mostRecent().args[0]).toContain('completed');
      expect(router.navigate).toHaveBeenCalled();
    });
    it('retains the note on failure, shows action context and allows retry', () => {
      component.submit();
      response.error({ status: 400 });
      expect(component.actionError).toContain('client transfer');
      expect(form.get('note').value).toBe('Synthetic transfer correction');
      expect(component.submitting).toBe(false);
      expect(router.navigate).not.toHaveBeenCalled();
    });
    it('does not claim completion when the request is queued for approval', () => {
      component.submit();
      response.next({ commandId: 42 });
      expect(snack.open.calls.mostRecent().args[0]).toContain('submitted for approval');
    });
  });
}
