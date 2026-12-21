import { Subject, of } from 'rxjs';
import { ListStandingInstructionsComponent } from './list-standing-instructions.component';
describe('Standing instruction account filters', () => {
  let component: ListStandingInstructionsComponent;
  let routeData: Subject<any>;
  let service: any;
  beforeEach(() => {
    routeData = new Subject();
    service = { getStandingInstructions: jasmine.createSpy().and.returnValue(of({ pageItems: [] })) };
    component = new ListStandingInstructionsComponent(
      {
        data: routeData,
        snapshot: { queryParams: { accountType: 'fromsavings' } },
        parent: { parent: { snapshot: { params: { clientId: 1116 } } } },
      } as any,
      service,
      { dateFormat: 'dd MMMM yyyy', language: { code: 'en' } } as any,
      {} as any,
    );
    component.instructionTableRef = { renderRows: jasmine.createSpy() } as any;
  });
  it('initializes the account family before fetching and filters by the selected account ID', () => {
    routeData.next({
      standingIntructionsTemplate: {
        fromClient: { id: 1116, displayName: 'Synthetic customer' },
        fromAccountOptions: [{ id: 63, accountNo: '000000063', productName: 'Savings' }],
      },
    });
    expect(service.getStandingInstructions.calls.mostRecent().args[0].fromAccountType).toBe('2');
    component.fromAccountId.setValue(63);
    component.filterStandingInstructions();
    expect(service.getStandingInstructions.calls.mostRecent().args[0]).toEqual(
      jasmine.objectContaining({
        clientId: 1116,
        fromAccountId: 63,
        fromAccountType: '2',
      }),
    );
  });
  it('allows clearing an account filter and handles a template without a fixed client', () => {
    routeData.next({ standingIntructionsTemplate: { fromAccountOptions: [] } });
    component.fromClientId.setValue(1116);
    component.fromAccountId.setValue(null);
    component.filterStandingInstructions();
    expect(service.getStandingInstructions.calls.mostRecent().args[0]).toEqual(
      jasmine.objectContaining({
        clientId: 1116,
        fromAccountId: null,
      }),
    );
  });
});
