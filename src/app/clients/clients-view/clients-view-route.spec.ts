import { BehaviorSubject, Subject, of } from 'rxjs';
import { ClientsViewComponent } from './clients-view.component';

describe('Customer profile route reuse', () => {
  const data = (id: number) => ({ clientViewData: { id }, clientDatatables: [] as any[], clientTemplateData: {} });
  it('clears the previous image and cancels old responses when customer changes', () => {
    const route = new BehaviorSubject(data(1));
    const first = new Subject<string>();
    const second = new Subject<string>();
    const service = { getClientProfileImage: jasmine.createSpy().and.callFake((id) => (id === 1 ? first : second)) };
    const c = new ClientsViewComponent(
      { data: route } as any,
      {} as any,
      service as any,
      { bypassSecurityTrustResourceUrl: (value: string) => value } as any,
      {} as any,
    );
    c.ngOnInit();
    first.next('customer-one');
    expect(c.clientImage).toBe('customer-one');
    route.next(data(2));
    expect(c.clientImage).toBeNull();
    expect(first.observers.length).toBe(0);
    first.next('late-customer-one');
    expect(c.clientImage).toBeNull();
    second.next('customer-two');
    expect(c.clientImage).toBe('customer-two');
    c.ngOnDestroy();
    expect(second.observers.length).toBe(0);
    expect(route.observers.length).toBe(0);
  });
  it('does not refetch the photo when only the current customer tab changes', () => {
    const route = new BehaviorSubject(data(1));
    const service = { getClientProfileImage: jasmine.createSpy().and.returnValue(of('one')) };
    const c = new ClientsViewComponent(
      { data: route } as any,
      {} as any,
      service as any,
      { bypassSecurityTrustResourceUrl: (value: string) => value } as any,
      {} as any,
    );
    c.ngOnInit();
    route.next(data(1));
    expect(service.getClientProfileImage).toHaveBeenCalledTimes(1);
    expect(c.clientImage).toBe('one');
    c.ngOnDestroy();
  });
});
