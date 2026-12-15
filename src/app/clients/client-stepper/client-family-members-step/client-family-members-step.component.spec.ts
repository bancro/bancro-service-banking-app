import { of } from 'rxjs';
import { ClientFamilyMembersStepComponent } from './client-family-members-step.component';

describe('Onboarding family member dialogs', () => {
  let component: ClientFamilyMembersStepComponent;
  let dialog: any;
  beforeEach(() => {
    dialog = { open: jasmine.createSpy().and.returnValue({ afterClosed: () => of(undefined) }) };
    component = new ClientFamilyMembersStepComponent(dialog);
    component.clientTemplate = { familyMemberOptions: {} };
  });
  it('keeps entries when Add, Edit or Remove is dismissed', () => {
    const member = { firstName: 'Synthetic' };
    component.clientFamilyMembers = [member];
    expect(() => component.addFamilyMember()).not.toThrow();
    expect(() => component.editFamilyMember(member, 0)).not.toThrow();
    expect(() => component.deleteFamilyMember(member.firstName, 0)).not.toThrow();
    expect(component.clientFamilyMembers).toEqual([member]);
  });
  it('applies only a confirmed dialog result', () => {
    dialog.open.and.returnValue({ afterClosed: () => of({ member: { firstName: 'Synthetic' } }) });
    component.addFamilyMember();
    expect(component.clientFamilyMembers.length).toBe(1);
    dialog.open.and.returnValue({ afterClosed: () => of({ member: { firstName: 'Updated' } }) });
    component.editFamilyMember(component.clientFamilyMembers[0], 0);
    expect(component.clientFamilyMembers[0].firstName).toBe('Updated');
    dialog.open.and.returnValue({ afterClosed: () => of({ delete: false }) });
    component.deleteFamilyMember('Updated', 0);
    expect(component.clientFamilyMembers.length).toBe(1);
    dialog.open.and.returnValue({ afterClosed: () => of({ delete: true }) });
    component.deleteFamilyMember('Updated', 0);
    expect(component.clientFamilyMembers.length).toBe(0);
  });
});
