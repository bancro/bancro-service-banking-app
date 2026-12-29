import { UntypedFormBuilder, Validators } from '@angular/forms';
import { of, Subject } from 'rxjs';
import { CreateClientComponent } from './create-client.component';
import { draftState } from './onboarding-drafts.service';

describe('Customer onboarding drafts', () => {
  let c: CreateClientComponent;
  let service: any;
  let save: Subject<any>;
  let read: Subject<any>;
  let create: any;
  const day = new Date(2026, 11, 4);
  beforeEach(() => {
    save = new Subject();
    read = new Subject();
    service = {
      list: jasmine.createSpy().and.returnValue(of({ items: [], total: 0 })),
      save: jasmine.createSpy().and.returnValue(save),
      get: jasmine.createSpy().and.returnValue(read),
      submissionStatus: jasmine.createSpy().and.returnValue(of({ status: 'draft' })),
      submit: jasmine.createSpy(),
    };
    create = jasmine.createSpy();
    c = new CreateClientComponent(
      { data: of({ clientTemplate: { isAddressEnabled: true, datatables: [] }, clientAddressFieldConfig: {} }) } as any,
      { navigate: jasmine.createSpy() } as any,
      { createClient: create } as any,
      { language: { code: 'en' }, dateFormat: 'dd MMMM yyyy' } as any,
      service,
      { detectChanges: (): void => undefined } as any,
    );
    const builder = new UntypedFormBuilder();
    c.clientGeneralStep = {
      createClientForm: builder.group({
        legalFormId: 2,
        officeId: 1,
        fullname: 'Synthetic company',
        active: false,
        addSavings: false,
        submittedOnDate: day,
        emailAddress: '',
        staffId: null,
      }),
    } as any;
    c.clientFamilyMembersStep = { clientFamilyMembers: [{ name: 'Synthetic linked person' }] } as any;
    c.clientAddressStep = { clientAddressData: [{ city: 'Synthetic town' }] } as any;
    c.clientDatatables = [] as any;
    c.stepper = { selectedIndex: 2, steps: { length: 4 } } as any;
    c.draftTitle = 'Company onboarding';
  });
  afterEach(() => c.ngOnDestroy());
  it('loads the actual submission status for each saved draft', () => {
    service.list.and.returnValue(of({ items: [{ id: 'submitted', revision: 2 }], total: 1 }));
    service.submissionStatus.and.returnValue(of({ status: 'created', clientId: 123 }));
    c.refreshDrafts();
    expect(service.submissionStatus).toHaveBeenCalledWith('submitted');
    expect(c.draftRows[0].status).toBe('created');
  });
  it('saves incomplete work, step and nested entries without creating a customer', () => {
    c.clientGeneralForm.get('fullname').setValue('');
    c.saveDraft();
    const [id, body] = service.save.calls.mostRecent().args;
    expect(id).toMatch(/^[0-9a-f-]{36}$/);
    expect(body.revision).toBe(0);
    expect(body.step).toBe(2);
    expect(body.state.general.fullname).toBe('');
    expect(body.state.general.submittedOnDate).toEqual({ calendarDate: [2026, 12, 4] });
    expect(body.state.family.length).toBe(1);
    expect(body.state.addresses[0].city).toBe('Synthetic town');
    expect(create).not.toHaveBeenCalled();
    expect(c.clientGeneralForm.value.submittedOnDate).toBe(day);
  });
  it('blocks duplicate saves and uses the returned revision for the next save', () => {
    c.saveDraft();
    c.saveDraft();
    expect(service.save).toHaveBeenCalledTimes(1);
    save.next({ revision: 1 });
    save.complete();
    expect(c.draftNotice).toContain('Draft saved');
    service.save.and.returnValue(of({ revision: 2 }));
    c.saveDraft();
    expect(service.save.calls.mostRecent().args[1].revision).toBe(1);
    expect(c.draftRevision).toBe(2);
  });
  it('retains all values after a conflict and does not automatically overwrite', () => {
    c.saveDraft();
    save.error({ status: 409 });
    expect(c.draftError).toContain('another tab');
    expect(c.clientGeneralForm.value.fullname).toBe('Synthetic company');
    expect(c.draftRevision).toBe(0);
    expect(service.save).toHaveBeenCalledTimes(1);
    expect(c.draftBusy).toBe(false);
  });
  it('requires explicit draft selection before loading saved work', () => {
    c.resumeDraft();
    expect(service.get).not.toHaveBeenCalled();
  });
  function loaded(): any {
    return {
      id: '5f7e1017-19d1-445c-80bf-123456789abc',
      revision: 4,
      title: 'Saved company',
      step: 1,
      state: {
        general: {
          legalFormId: 2,
          officeId: 1,
          fullname: 'Restored company',
          active: false,
          addSavings: false,
          submittedOnDate: { calendarDate: [2026, 12, 2] },
        },
        family: [],
        addresses: [],
        datatables: {},
      },
    };
  }
  it('restores dates and the saved step, and clears unrelated unsaved values', () => {
    c.clientGeneralForm.get('emailAddress').setValue('unsaved@example.invalid');
    c.draftChoice = { id: 'chosen' };
    c.resumeDraft();
    read.next(loaded());
    read.complete();
    expect(c.clientGeneralForm.value.fullname).toBe('Restored company');
    expect(c.clientGeneralForm.value.emailAddress).toBeNull();
    expect(c.clientGeneralForm.value.submittedOnDate).toEqual(new Date(2026, 11, 2));
    expect(c.clientFamilyMembersStep.clientFamilyMembers).toEqual([]);
    expect(c.clientAddressStep.clientAddressData).toEqual([]);
    expect(c.stepper.selectedIndex).toBe(1);
    expect(c.draftRevision).toBe(4);
    expect(c.draftChoice).toBeNull();
  });
  it('leaves the form unchanged if access to the draft is denied', () => {
    c.draftChoice = { id: 'chosen' };
    c.resumeDraft();
    read.error({ status: 404 });
    expect(c.clientGeneralForm.value.fullname).toBe('Synthetic company');
    expect(c.draftError).toContain('outside your current access');
  });
  it('refuses an outdated datatable schema without replacing the current form', () => {
    const result = loaded();
    result.state.datatables = { 'Removed data table': { value: 3 } };
    c.draftChoice = { id: result.id };
    c.resumeDraft();
    read.next(result);
    read.complete();
    expect(c.clientGeneralForm.value.fullname).toBe('Synthetic company');
    expect(c.draftError).toContain('saved structure');
  });
  it('pages through the server-owned draft list', () => {
    c.refreshDrafts(20);
    expect(service.list).toHaveBeenCalledWith(20);
    expect(c.draftOffset).toBe(20);
  });
  it('cancels late resume responses when the page is destroyed', () => {
    c.draftChoice = { id: 'chosen' };
    c.resumeDraft();
    c.ngOnDestroy();
    expect(read.observers.length).toBe(0);
    read.next(loaded());
    expect(c.clientGeneralForm.value.fullname).toBe('Synthetic company');
  });
  it('requires a name before saving', () => {
    c.draftTitle = '  ';
    c.saveDraft();
    expect(service.save).not.toHaveBeenCalled();
  });
  it('round trips nested calendar dates without changing ordinary text', () => {
    const value: any = { name: '2026-12-04', family: [{ date: day }], nil: null, n: 12.3 };
    expect(draftState(draftState(value), true)).toEqual(value);
    expect(draftState({ calendarDate: [2026, 2, 28] }, true)).toEqual(new Date(2026, 1, 28));
    expect(() => draftState({ calendarDate: [2026, 2, 30] }, true)).toThrow();
    expect(() => draftState(JSON.parse('{"__proto__":{}}'), true)).toThrow();
  });

  it('retains personal family entries when switching to a company without including them in the company payload', () => {
    c.legalFormChange({ legalForm: 2 });
    expect(c.familyDraft.length).toBe(1);
    c.clientFamilyMembersStep = undefined;
    c.saveDraft();
    expect(service.save.calls.mostRecent().args[1].state.family.length).toBe(1);
    expect(c.client.familyMembers).toBeUndefined();
  });

  it('restores a company draft when the personal family step is not present', () => {
    c.clientFamilyMembersStep = undefined;
    c.legalFormType = 2;
    c.draftChoice = { id: 'chosen' };
    c.resumeDraft();
    read.next(loaded());
    read.complete();
    expect(c.draftError).toBe('');
    expect(c.draftRevision).toBe(4);
    expect(c.familyDraft).toEqual([]);
  });

  it('links incomplete sections to the correct company step and blocks submission', () => {
    c.legalFormType = 2;
    c.clientGeneralForm.get('fullname').setValidators(Validators.required);
    c.clientGeneralForm.get('fullname').setValue('');
    const issues = c.reviewIssues();
    expect(issues.map((issue) => issue.step)).toEqual([0, 1]);
    c.submit();
    expect(create).not.toHaveBeenCalled();
    expect(c.stepper.selectedIndex).toBe(0);
    expect(c.clientGeneralForm.touched).toBe(true);
  });

  function readyToSubmit(): Subject<any> {
    c.clientTemplate.isAddressEnabled = false;
    const request = new Subject<any>();
    service.save.and.returnValue(of({ revision: 2 }));
    service.submit.and.returnValue(request);
    return request;
  }

  it('blocks a second click and does not navigate for a pending approval with a resource ID', () => {
    const request = readyToSubmit();
    c.submit();
    c.submit();
    expect(service.submit).toHaveBeenCalledTimes(1);
    request.next({ status: 'awaitingApproval', clientId: 123, commandId: 99 });
    request.complete();
    expect(c.submissionNotice).toContain('independent approval');
    expect((c as any).router.navigate).not.toHaveBeenCalled();
    c.submit();
    c.saveDraft();
    expect(service.submit).toHaveBeenCalledTimes(1);
    expect(service.save).toHaveBeenCalledTimes(1);
  });

  it('locks an ambiguous outcome and preserves the entered details', () => {
    const request = readyToSubmit();
    c.submit();
    request.error({ status: 504 });
    c.submit();
    expect(service.submit).toHaveBeenCalledTimes(1);
    expect(c.submissionLocked).toBe(true);
    expect(c.clientGeneralForm.value.fullname).toBe('Synthetic company');
  });

  it('shows a rejected field and allows correction without losing entries', () => {
    const request = readyToSubmit();
    c.submit();
    request.error({
      status: 400,
      error: { errors: [{ parameterName: 'submittedOnDate', defaultUserMessage: 'Choose a valid date.' }] },
    });
    expect(c.submissionError).toContain('Submitted on: Choose a valid date.');
    expect(c.submissionLocked).toBe(false);
    expect(c.clientGeneralForm.value.fullname).toBe('Synthetic company');
  });

  it('opens the customer only after a confirmed create response', () => {
    const request = readyToSubmit();
    c.submit();
    request.next({ status: 'created', clientId: 123 });
    request.complete();
    expect((c as any).router.navigate).toHaveBeenCalledWith(['../', 123, 'general'], jasmine.any(Object));
  });

  it('resumes an already submitted draft by opening its existing customer, not recreating it', () => {
    service.submissionStatus.and.returnValue(of({ status: 'created', clientId: 123, section: 'documents' }));
    c.draftChoice = { id: 'chosen' };
    c.resumeDraft();
    read.next(loaded());
    read.complete();
    expect((c as any).router.navigate).toHaveBeenCalledWith(['../', 123, 'documents'], jasmine.any(Object));
    expect(service.continuation).toEqual({ draftId: loaded().id, clientId: 123 });
    expect(service.submit).not.toHaveBeenCalled();
    expect(service.save).not.toHaveBeenCalled();
  });

  it('does not submit anything when saving current progress fails', () => {
    readyToSubmit();
    service.save.and.returnValue(save);
    c.submit();
    save.error({ status: 409 });
    expect(service.submit).not.toHaveBeenCalled();
    expect(c.submissionLocked).toBe(true);
  });

  it('resumes only a durable reservation and does not resend edited form data', () => {
    c.draftId = 'owned';
    c.draftRevision = 2;
    c.submissionState = 'reserved';
    c.submissionLocked = true;
    service.submit.and.returnValue(of({ status: 'created', clientId: 123 }));
    c.checkSubmission(true);
    expect(service.submit).toHaveBeenCalledWith('owned', 2, {});
  });
});
