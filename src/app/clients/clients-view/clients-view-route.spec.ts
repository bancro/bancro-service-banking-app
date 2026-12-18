import { BehaviorSubject, Subject, of } from 'rxjs';
import { ClientsViewComponent } from './clients-view.component';
import { NavigationEnd } from '@angular/router';

describe('Customer profile route reuse', () => {
  const data = (id: number) => ({ clientViewData: { id }, clientDatatables: [] as any[], clientTemplateData: {} });
  it('remembers onboarding sections only for the linked customer and stops after destruction', () => {
    const route = new BehaviorSubject(data(1));
    const events = new Subject<any>();
    const router = { events, url: '/clients/1/general' };
    const drafts = {
      continuation: { draftId: 'private', clientId: 1 },
      rememberSection: jasmine.createSpy().and.returnValue(of({ saved: true })),
    };
    const c = new ClientsViewComponent(
      { data: route } as any,
      router as any,
      { getClientProfileImage: () => of('') } as any,
      { bypassSecurityTrustResourceUrl: (v: string) => v } as any,
      {} as any,
      drafts as any,
    );
    c.ngOnInit();
    expect(drafts.rememberSection).toHaveBeenCalledWith('private', 'general');
    router.url = '/clients/1/documents';
    events.next(new NavigationEnd(1, router.url, router.url));
    expect(drafts.rememberSection).toHaveBeenCalledWith('private', 'documents');
    events.next(new NavigationEnd(2, router.url, router.url));
    expect(drafts.rememberSection).toHaveBeenCalledTimes(2);
    router.url = '/clients/2/kyc-parties';
    route.next(data(2));
    events.next(new NavigationEnd(3, router.url, router.url));
    expect(c.continuingOnboarding).toBe(false);
    expect(drafts.rememberSection).toHaveBeenCalledTimes(2);
    c.ngOnDestroy();
    expect(events.observers.length).toBe(0);
  });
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
