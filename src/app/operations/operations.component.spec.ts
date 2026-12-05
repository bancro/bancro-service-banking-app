import { FormBuilder } from '@angular/forms';
import { OperationsComponent } from './operations.component';
import { Subject, of } from 'rxjs';

describe('Operations section navigation', () => {
  const cases: Array<[string, string, (component: OperationsComponent) => void]> = [
    ['payment approval', 'decideApproval', (c) => c.approve({ id: 'item' })],
    ['payment rejection', 'decideApproval', (c) => c.reject({ id: 'item' })],
    ['alert resolution', 'updateAlert', (c) => c.updateAlert({ id: 'item' }, 'RESOLVED')],
    ['dispute resolution', 'updateDispute', (c) => c.updateDisputeStatus({ id: 'item' }, 'RESOLVED')],
    ['POS reversal', 'posReverse', (c) => c.posReverse({ id: 'item' })],
    [
      'POS certification reset',
      'recordPosCertification',
      (c) => c.recordPosCertification({ case_code: 'case' }, 'PENDING'),
    ],
    [
      'card certification reset',
      'recordCardCertification',
      (c) => c.recordCardCertification({ case_code: 'case' }, 'PENDING'),
    ],
    [
      'NIP certification reset',
      'recordNibssCertification',
      (c) => c.recordCertification({ case_code: 'case' }, 'PENDING'),
    ],
    [
      'NPS certification reset',
      'recordNpsCertification',
      (c) => c.recordNpsCertification({ caseCode: 'case' }, 'PENDING'),
    ],
    ['webhook editing', 'updateWebhook', (c) => c.editWebhook({ id: 'item' })],
    ['card approval', 'decideCardLifecycle', (c) => c.decideCardLifecycle({ id: 'item' }, 'APPROVE')],
    ['accounting approval', 'decideAccountingChange', (c) => c.decideAccountingChange({ id: 'item' }, 'APPROVE')],
    ['fee reversal', 'reverseFeeJournal', (c) => c.reverseFeeJournal({ id: 'item' })],
    ['variance approval', 'decideVarianceOverride', (c) => c.decideVarianceOverride({ id: 'item' }, 'APPROVE')],
    [
      'branch reopening',
      'reopenBranch',
      (c) => {
        c.branchControlForm.patchValue({ officeId: 1 });
        c.reopenBranch();
      },
    ],
  ];
  cases.forEach(([label, method, open]) => {
    it('cancels ' + label + ' without sending a request', () => {
      const closed = new Subject<any>();
      const service = jasmine.createSpyObj('service', [method]);
      const dialog = jasmine.createSpyObj('dialog', ['open']);
      dialog.open.and.returnValue({ afterClosed: () => closed });
      const component = new OperationsComponent(new FormBuilder(), service, dialog);
      spyOn(component, 'refresh');
      open(component);
      expect(dialog.open).toHaveBeenCalledTimes(1);
      expect(service[method]).not.toHaveBeenCalled();
      closed.next('');
      expect(service[method]).not.toHaveBeenCalled();
      expect(component.refresh).not.toHaveBeenCalled();
    });
  });

  it('keeps webhook subscriptions unchanged while saving the reviewed URL', () => {
    const service = jasmine.createSpyObj('service', ['updateWebhook']);
    service.updateWebhook.and.returnValue(of({}));
    const dialog = jasmine.createSpyObj('dialog', ['open']);
    dialog.open.and.returnValue({ afterClosed: () => new Subject<any>() });
    const component = new OperationsComponent(new FormBuilder(), service, dialog);
    component.editWebhook({
      id: 'hook',
      enabled: true,
      event_types: 'payment.completed',
      callback_url: 'https://old.test',
    });
    const data = dialog.open.calls.mostRecent().args[1].data;
    expect(data.formfields[0].value).toBe('https://old.test');
    data.onSubmit({ note: ' https://reviewed.test ' }).subscribe();
    expect(service.updateWebhook).toHaveBeenCalledWith('hook', {
      callbackUrl: 'https://reviewed.test',
      enabled: true,
      eventTypes: 'payment.completed',
    });
  });

  it('rejects whitespace-only required reasons before calling the API', () => {
    const service = jasmine.createSpyObj('service', ['reverseFeeJournal']);
    const dialog = jasmine.createSpyObj('dialog', ['open']);
    dialog.open.and.returnValue({ afterClosed: () => new Subject<any>() });
    const component = new OperationsComponent(new FormBuilder(), service, dialog);
    component.reverseFeeJournal({ id: 'journal' });
    let message = '';
    dialog.open.calls
      .mostRecent()
      .args[1].data.onSubmit({ note: '   ' })
      .subscribe({
        error: (error: any) => (message = error.error.message),
      });
    expect(message).toContain('meaningful');
    expect(service.reverseFeeJournal).not.toHaveBeenCalled();
  });

  it('supports keyboard navigation without losing an unfinished form', () => {
    const component = new OperationsComponent(new FormBuilder(), {} as any, {} as any);
    component.policyForm.patchValue({ name: 'Unsaved policy draft' });
    const tablist = document.createElement('nav');
    tablist.setAttribute('role', 'tablist');
    component.workspaceSections.forEach((section) => {
      const button = document.createElement('button');
      button.id = 'ops-tab-' + section.id;
      tablist.appendChild(button);
    });
    document.body.appendChild(tablist);
    try {
      const event = new KeyboardEvent('keydown', { key: 'End', bubbles: true, cancelable: true });
      tablist.firstElementChild.addEventListener('keydown', (key: KeyboardEvent) => component.navigateSections(key, 0));
      tablist.firstElementChild.dispatchEvent(event);
      expect(component.activeSection).toBe('webhooks');
      expect(document.activeElement.id).toBe('ops-tab-webhooks');
      expect(component.policyForm.get('name').value).toBe('Unsaved policy draft');
      expect(event.defaultPrevented).toBe(true);
    } finally {
      tablist.remove();
    }
  });
  it('does not send an activation when its popup is cancelled', () => {
    const closed = new Subject<any>();
    const service = jasmine.createSpyObj('service', ['requestActivation']);
    const dialog = jasmine.createSpyObj('dialog', ['open']);
    dialog.open.and.returnValue({ afterClosed: () => closed });
    const component = new OperationsComponent(new FormBuilder(), service, dialog);
    component.requestProductionActivation('NIP');
    expect(service.requestActivation).not.toHaveBeenCalled();
    closed.next('');
    expect(service.requestActivation).not.toHaveBeenCalled();
  });

  it('submits only the reviewed rail and refreshes only after successful popup submission', () => {
    const closed = new Subject<any>();
    const service = jasmine.createSpyObj('service', ['requestActivation']);
    service.requestActivation.and.returnValue(of({ id: 'request' }));
    const dialog = jasmine.createSpyObj('dialog', ['open']);
    dialog.open.and.returnValue({ afterClosed: () => closed });
    const component = new OperationsComponent(new FormBuilder(), service, dialog);
    spyOn(component, 'refresh');
    component.requestProductionActivation('POS');
    component.selectedIntegrationRail = 'NIP';
    dialog.open.calls.mostRecent().args[1].data.onSubmit({ note: '  reviewed  ' }).subscribe();
    expect(service.requestActivation).toHaveBeenCalledTimes(1);
    expect(service.requestActivation).toHaveBeenCalledWith('POS', 'reviewed');
    expect(component.refresh).not.toHaveBeenCalled();
    closed.next({ data: {} });
    expect(component.refresh).toHaveBeenCalledTimes(1);
  });

  it('requires a rejection reason and does not call the API merely by opening its popup', () => {
    const service = jasmine.createSpyObj('service', ['decideActivation']);
    const dialog = jasmine.createSpyObj('dialog', ['open']);
    dialog.open.and.returnValue({ afterClosed: () => new Subject<any>() });
    const component = new OperationsComponent(new FormBuilder(), service, dialog);
    component.decideProductionActivation({ id: 'approval', rail: 'NPS' }, 'REJECT');
    expect(dialog.open.calls.mostRecent().args[1].data.formfields[0].required).toBe(true);
    expect(service.decideActivation).not.toHaveBeenCalled();
  });
});
