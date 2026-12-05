import { of, Subject } from 'rxjs';
import { ShellComponent } from './shell.component';

describe('Shell route headings and lifecycle', () => {
  let component: ShellComponent;
  let route: { url: string };
  let progress: Subject<string>;
  let changeDetector: any;

  beforeEach(() => {
    route = { url: '/' };
    progress = new Subject();
    changeDetector = { detectChanges: jasmine.createSpy('detectChanges') };
    component = new ShellComponent(
      { observe: () => of({ matches: false }) } as any,
      { updateProgressBar: progress } as any,
      changeDetector,
      route as any,
    );
  });

  afterEach(() => component.ngOnDestroy());

  it('keeps the route heading on account creation while account views supply their own', () => {
    route.url = '/clients/1115/loans-accounts/create';
    expect(component.hasCustomHeading).toBe(false);
    route.url = '/clients/1115/loans-accounts/26/general';
    expect(component.hasCustomHeading).toBe(true);
    route.url = '/organization/bulk-import/Clients';
    expect(component.hasCustomHeading).toBe(true);
  });

  it('updates progress while mounted and unsubscribes on destruction', () => {
    component.ngOnInit();
    progress.next('indeterminate');
    expect(component.progressBarMode).toBe('indeterminate');
    expect(changeDetector.detectChanges).toHaveBeenCalledTimes(1);
    component.ngOnDestroy();
    progress.next('determinate');
    expect(component.progressBarMode).toBe('indeterminate');
    expect(progress.observers.length).toBe(0);
  });

  it('uses the new admin list headings while retaining headings on linked forms', () => {
    for (const url of [
      '/products',
      '/settings',
      '/organization',
      '/system',
      '/accounting',
      '/appusers',
      '/products/loan-products',
      '/products/charges',
      '/system/codes',
      '/organization/employees',
    ]) {
      route.url = url;
      expect(component.hasCustomHeading).toBe(true, url);
    }
    for (const url of ['/products/charges/create', '/organization/employees/create', '/system/codes/3']) {
      route.url = url;
      expect(component.hasCustomHeading).toBe(false, url);
    }
  });

  it('uses one heading throughout the tax and delinquency configuration flows', () => {
    for (const url of [
      '/system/configurations',
      '/system/configurations/10/edit',
      '/system/manage-jobs/7/viewhistory',
      '/products/tax-configurations',
      '/products/saving-products/39/edit',
      '/products/loan-products/2/edit',
      '/products/share-products/2/edit',
      '/products/fixed-deposit-products/2/edit',
      '/products/recurring-deposit-products/2/edit',
      '/products/tax-configurations/tax-components/create',
      '/products/tax-configurations/tax-groups/11/edit',
      '/products/delinquency-bucket-configurations/ranges/1',
      '/products/delinquency-bucket-configurations/buckets/1/edit',
    ]) {
      route.url = url;
      expect(component.hasCustomHeading).toBe(true, url);
    }
  });
});
