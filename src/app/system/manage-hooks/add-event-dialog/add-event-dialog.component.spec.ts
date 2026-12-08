import { UntypedFormBuilder } from '@angular/forms';
import { AddEventDialogComponent } from './add-event-dialog.component';
describe('Hook event selection', () => {
  let c: AddEventDialogComponent;
  let dialog: any;
  beforeEach(() => {
    dialog = { close: jasmine.createSpy() };
    c = new AddEventDialogComponent(dialog, new UntypedFormBuilder(), {
      groupings: [
        {
          name: 'Group A',
          entities: [
            { name: 'FIRST', actions: ['CREATE'] },
            { name: 'SECOND', actions: ['UPDATE', 'DELETE'] },
          ],
        },
        { name: 'Group B', entities: [{ name: 'THIRD', actions: ['READ'] }] },
      ],
    });
    c.ngOnInit();
  });
  afterEach(() => c.ngOnDestroy());
  it('uses the selected entity actions, not the first entity', () => {
    c.eventForm.patchValue({ grouping: 'Group A', entity: 'SECOND' });
    expect(c.actionData).toEqual(['UPDATE', 'DELETE']);
  });
  it('clears stale entity and action when group changes', () => {
    c.eventForm.patchValue({ grouping: 'Group A', entity: 'SECOND', action: 'UPDATE' });
    c.eventForm.get('grouping').setValue('Group B');
    expect(c.eventForm.value.entity).toBe('');
    expect(c.eventForm.value.action).toBe('');
    expect(c.valid).toBe(false);
  });
  it('clears stale action when entity changes', () => {
    c.eventForm.patchValue({ grouping: 'Group A', entity: 'SECOND', action: 'UPDATE' });
    c.eventForm.get('entity').setValue('FIRST');
    expect(c.eventForm.value.action).toBe('');
  });
  it('rejects arbitrary options', () => {
    c.eventForm.patchValue({ grouping: 'Group A', entity: 'FIRST', action: 'DELETE' });
    c.submit();
    expect(dialog.close).not.toHaveBeenCalled();
  });
  it('returns only a valid selected event', () => {
    c.eventForm.patchValue({ grouping: 'Group A', entity: 'SECOND', action: 'DELETE' });
    c.submit();
    expect(dialog.close).toHaveBeenCalledWith({ grouping: 'Group A', entity: 'SECOND', action: 'DELETE' });
  });
  it('handles unknown groups without throwing', () => {
    c.eventForm.get('grouping').setValue('Missing');
    expect(c.entityData.length).toBe(0);
    expect(c.valid).toBe(false);
  });
  it('Cancel returns no event', () => {
    c.cancel();
    expect(dialog.close).toHaveBeenCalledWith();
  });
  it('stops form listeners on destroy', () => {
    c.ngOnDestroy();
    c.eventForm.get('grouping').setValue('Group A');
    expect(c.entityData.length).toBe(0);
  });
});
