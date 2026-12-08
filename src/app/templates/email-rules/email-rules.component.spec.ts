import { UntypedFormBuilder } from '@angular/forms';
import { of, Subject, throwError } from 'rxjs';
import { EmailRulesComponent } from './email-rules.component';

describe('Email action rules', () => {
  let component: EmailRulesComponent;
  let service: any;
  let permissions: string[];
  let response: Subject<any>;
  let dialog: any;
  const rule = {
    id: 4,
    campaignType: 3,
    campaignName: 'Approval notice',
    businessRuleId: 190,
    emailSubject: 'Loan approved',
    campaignStatus: { id: 100 },
    paramValue: JSON.stringify({ reportName: 'Loan Approved - Email', templateId: '7', templateName: 'Welcome' }),
  };
  const fill = () => {
    component.edit();
    component.form.patchValue({
      campaignName: '  Approval notice  ',
      businessRuleId: 190,
      templateId: 7,
      emailSubject: '  Loan approved  ',
    });
  };
  beforeEach(() => {
    permissions = ['ALL_FUNCTIONS'];
    response = new Subject<any>();
    service = {
      list: jasmine.createSpy().and.returnValue(of([rule, { ...rule, campaignType: 1 }])),
      actions: jasmine.createSpy().and.returnValue(
        of([
          { reportId: 190, reportName: 'Loan Approved - Email' },
          { reportId: 999, reportName: 'Unrelated' },
        ]),
      ),
      save: jasmine.createSpy().and.returnValue(response),
      changeState: jasmine.createSpy().and.returnValue(response),
    };
    dialog = { open: jasmine.createSpy().and.returnValue({ close: jasmine.createSpy() }) };
    component = new EmailRulesComponent(
      new UntypedFormBuilder(),
      service,
      {
        getTemplates: () =>
          of([
            { id: 7, name: 'Welcome', type: 'Email', text: '<p>Hello {{firstname}}</p>' },
            { id: 8, type: 'SMS' },
          ]),
      } as any,
      { getCredentials: () => ({ permissions }) } as any,
      { businessDate: new Date(2026, 11, 6) } as any,
      dialog,
    );
    component.ngOnInit();
  });
  afterEach(() => component.ngOnDestroy());
  it('lists only action campaigns, supported actions and email templates', () => {
    expect(component.rules.length).toBe(1);
    expect(component.actions.length).toBe(1);
    expect(component.templates.length).toBe(1);
  });
  it('builds a draft with a saved template link and blocks duplicate submissions', () => {
    fill();
    component.save();
    component.save();
    expect(service.save).toHaveBeenCalledTimes(1);
    const payload = service.save.calls.mostRecent().args[0];
    expect(payload.campaignType).toBe(3);
    expect(payload.campaignName).toBe('Approval notice');
    expect(payload.emailSubject).toBe('Loan approved');
    expect(JSON.parse(payload.paramValue).templateId).toBe('7');
    expect(payload.emailMessage).toBe('<p>Hello {{firstname}}</p>');
    expect(service.changeState).not.toHaveBeenCalled();
    response.next({ resourceId: 5 });
    expect(component.editorOpen).toBe(false);
  });
  it('cannot save with an unavailable template or action', () => {
    fill();
    component.form.patchValue({ templateId: 99 });
    component.save();
    expect(service.save).not.toHaveBeenCalled();
    expect(component.error).toContain('available');
  });
  it('rejects whitespace names and subjects', () => {
    fill();
    component.form.patchValue({ campaignName: ' ', emailSubject: ' ' });
    component.save();
    expect(service.save).not.toHaveBeenCalled();
  });
  it('requires create or update permissions even for direct method calls', () => {
    fill();
    permissions = ['READ_EMAIL_CAMPAIGN'];
    component.save();
    expect(service.save).not.toHaveBeenCalled();
    component.cancel();
    component.edit();
    expect(component.editorOpen).toBe(false);
  });
  it('does not edit an enabled rule', () => {
    component.edit({ ...rule, campaignStatus: { id: 300 } });
    expect(component.editorOpen).toBe(false);
  });
  it('retains draft inputs after an unconfirmed save', () => {
    fill();
    component.save();
    response.error(new Error('offline'));
    expect(component.editorOpen).toBe(true);
    expect(component.pending).toBe(false);
    expect(component.form.value.templateId).toBe(7);
    expect(component.error).toContain('retained');
  });
  it('cancel does not change server data', () => {
    fill();
    component.cancel();
    expect(component.editorOpen).toBe(false);
    expect(service.save).not.toHaveBeenCalled();
  });
  it('shows maker-checker submission without claiming activation', () => {
    fill();
    component.save();
    response.next({ commandId: 20 });
    expect(component.notice).toContain('approval status');
    expect(service.changeState).not.toHaveBeenCalled();
  });
  it('requires confirmation and uses the business date for activation', () => {
    component.requestState(rule);
    expect(service.changeState).not.toHaveBeenCalled();
    expect(component.stateDate).toBe('2026-12-06');
    component.confirmState();
    component.confirmState();
    expect(service.changeState).toHaveBeenCalledTimes(1);
    expect(service.changeState).toHaveBeenCalledWith(4, 'activate', '2026-12-06');
  });
  it('maps active and closed states to the correct lifecycle commands', () => {
    component.requestState({ ...rule, campaignStatus: { id: 300 } });
    expect(component.stateCommand).toBe('close');
    component.closeDialog();
    component.requestState({ ...rule, campaignStatus: { id: 600 } });
    expect(component.stateCommand).toBe('reactivate');
  });
  it('blocks direct lifecycle calls without permission or a valid date', () => {
    component.requestState(rule);
    component.stateDate = '';
    component.confirmState();
    expect(service.changeState).not.toHaveBeenCalled();
    component.stateDate = '2026-12-06';
    permissions = ['READ_EMAIL_CAMPAIGN'];
    component.confirmState();
    expect(service.changeState).not.toHaveBeenCalled();
  });
  it('retains the confirmation on a failed state change', () => {
    component.requestState(rule);
    component.confirmState();
    response.error(new Error('offline'));
    expect(component.stateError).toContain('could not be confirmed');
    expect(component.pending).toBe(false);
  });
  it('handles malformed legacy parameters and search without throwing', () => {
    expect(component.params({ paramValue: 'invalid' })).toEqual({});
    component.search = 'approval';
    expect(component.filtered.length).toBe(1);
    component.search = 'unmatched';
    expect(component.rows.length).toBe(0);
  });
  it('clears stale rules after load failure', () => {
    service.list.and.returnValue(throwError(new Error('offline')));
    component.load();
    expect(component.rules.length).toBe(0);
    expect(component.error).toContain('could not be loaded');
  });
});
