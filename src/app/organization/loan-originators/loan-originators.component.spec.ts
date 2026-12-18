import { of, Subject, throwError } from 'rxjs';
import { LoanOriginatorsComponent } from './loan-originators.component';

describe('Loan originator workflows', () => {
  let component: LoanOriginatorsComponent;
  let service: any;
  let permissions: string[];
  let dialog: any;
  beforeEach(() => {
    permissions = ['ALL_FUNCTIONS'];
    service = jasmine.createSpyObj('originators', ['list', 'template', 'save', 'remove', 'loan', 'links', 'link']);
    service.list.and.returnValue(of({ pageItems: [], totalFilteredRecords: 0 }));
    dialog = jasmine.createSpyObj('dialog', ['open']);
    component = new LoanOriginatorsComponent(service, { getCredentials: () => ({ permissions }) } as any, dialog, {
      snapshot: { queryParamMap: { get: (): string | null => null } },
    } as any);
  });
  afterEach(() => component.ngOnDestroy());
  it('does not read the directory without permission', () => {
    permissions = ['READ_LOAN'];
    component.ngOnInit();
    expect(service.list).not.toHaveBeenCalled();
  });
  it('requests the selected backend page and filters', () => {
    component.total = 30;
    component.search = 'Broker';
    component.status = 'ACTIVE';
    component.load(1);
    expect(service.list).toHaveBeenCalledWith(1, 10, 'Broker', 'ACTIVE');
  });
  it('does not allow a read-only user to open an edit popup', () => {
    permissions = ['READ_LOAN_ORIGINATOR'];
    component.open({} as any, { id: 1 });
    expect(dialog.open).not.toHaveBeenCalled();
    expect(service.template).not.toHaveBeenCalled();
  });
  it('clears the previous loan when its lookup changes', () => {
    component.loan = { id: 4 };
    component.linked = [{ id: 8 }];
    component.clearLoan();
    expect(component.loan).toBeNull();
    expect(component.linked).toEqual([]);
  });
  it('populates the account name and existing originators', () => {
    component.loanId = '4';
    service.loan.and.returnValue(of({ id: 4, clientName: 'Synthetic customer' }));
    service.links.and.returnValue(of({ originators: [{ id: 8 }] }));
    component.lookup();
    expect(component.loan.clientName).toBe('Synthetic customer');
    expect(component.isLinked(8)).toBe(true);
  });
  it('rejects invalid loan identifiers before sending a request', () => {
    component.loanId = '4/5';
    component.lookup();
    expect(service.loan).not.toHaveBeenCalled();
  });
  it('ignores a stale loan lookup response', () => {
    const loan = new Subject<any>();
    component.loanId = '4';
    service.loan.and.returnValue(loan);
    service.links.and.returnValue(of({ originators: [] }));
    component.lookup();
    component.loanId = '5';
    loan.next({ id: 4 });
    loan.complete();
    expect(component.loan).toBeNull();
  });
  it('does not link to an active loan', () => {
    component.loan = { id: 4, status: { id: 300 } };
    component.changeLink({ id: 8, status: 'ACTIVE' });
    expect(service.link).not.toHaveBeenCalled();
  });
  it('does not attach an inactive originator', () => {
    component.loan = { id: 4, status: { id: 100 } };
    component.changeLink({ id: 8, status: 'INACTIVE' });
    expect(service.link).not.toHaveBeenCalled();
  });
  it('keeps the approval-pending message distinct from a saved change', () => {
    component.draft = { name: 'Partner', externalId: 'qa', status: 'ACTIVE' };
    service.save.and.returnValue(of({ commandId: 12 }));
    component.save();
    expect(component.notice).toContain('submitted for approval');
  });
  it('blocks a double save while the first request is in flight', () => {
    component.draft = { name: 'Partner', externalId: 'qa', status: 'ACTIVE' };
    service.save.and.returnValue(new Subject<any>());
    component.save();
    component.save();
    expect(service.save).toHaveBeenCalledTimes(1);
  });
  it('shows server validation errors without closing the form', () => {
    component.draft = { name: 'Partner', externalId: 'qa', status: 'ACTIVE' };
    service.save.and.returnValue(throwError({ status: 400, error: { defaultUserMessage: 'Duplicate reference' } }));
    component.save();
    expect(component.dialogError).toContain('Duplicate reference');
    expect(component.saving).toBe(false);
  });
});
