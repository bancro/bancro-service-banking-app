import { of, Subject } from 'rxjs';
import { WebAppComponent } from './web-app.component';
import { DividendsResolver } from './products/share-products/dividends-share-product/dividends.resolver';
import { GeneralTabComponent } from './clients/clients-view/general-tab/general-tab.component';
import { HomeComponent } from './home/home.component';
import { activities } from './home/activities';

describe('December workbook regression fixes', () => {
  it('leaves Ctrl+A in editable controls to the browser', () => {
    const handler = WebAppComponent.prototype.onKeydownHandler;
    for (const tag of ['input', 'textarea', 'select']) {
      const target = document.createElement(tag);
      expect(() => handler.call({} as any, { target, ctrlKey: true, key: 'a' } as any)).not.toThrow();
    }
  });
  it('reads the actual productId for dividend queries', () => {
    const products: any = { getDividends: jasmine.createSpy().and.returnValue(of([])) };
    const resolver: any = new DividendsResolver(products);
    const route: any = { paramMap: { get: (key: string) => (key === 'productId' ? '17' : null) } };
    resolver.resolve(route);
    expect(products.getDividends).toHaveBeenCalledWith('17');
  });
  it('does not waive on the initial click or cancelled confirmation', () => {
    const closed = new Subject<any>();
    const api: any = { waiveClientCharge: jasmine.createSpy().and.returnValue(of({ resourceId: 9 })) };
    let options: any;
    const dialog: any = {
      open: jasmine.createSpy().and.callFake((_: any, config: any) => {
        options = config;
        return { afterClosed: () => closed };
      }),
    };
    const component = new GeneralTabComponent({} as any, api, {} as any, dialog);
    component.upcomingCharges = [{ id: 9, name: 'Synthetic charge', amountOutstanding: 150 }];
    component.waiveCharge('9', '570');
    component.waiveCharge('9', '570');
    expect(dialog.open).toHaveBeenCalledTimes(1);
    expect(api.waiveClientCharge).not.toHaveBeenCalled();
    expect(options.data.description).toContain('150');
    expect(options.data.description).toContain('570');
    closed.next(undefined);
    expect(api.waiveClientCharge).not.toHaveBeenCalled();
    component.waiveCharge('9', '570');
    options.data.onSubmit();
    expect(api.waiveClientCharge).toHaveBeenCalledTimes(1);
  });
  it('finds substrings and contains no empty catalogue destinations', () => {
    const component: any = Object.create(HomeComponent.prototype);
    component.allActivities = activities;
    expect(component.filterActivity('deposit').length).toBeGreaterThan(1);
    expect(activities.every((entry: any) => entry.path.startsWith('/') && !entry.path.includes(':'))).toBe(true);
    expect(activities.find((entry: any) => entry.activity === 'frequent postings').path).toBe(
      '/accounting/journal-entries/frequent-postings',
    );
  });
});
