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
      '/system/reports/create',
      '/system/reports/211',
      '/system/reports/211/edit',
      '/organization/tellers',
      '/organization/tellers/11',
      '/organization/tellers/11/cashiers',
      '/organization/tellers/11/cashiers/10/transactions',
      '/organization/employees',
      '/organization/employees/create',
      '/organization/employees/42',
      '/organization/employees/42/edit',
    ]) {
      route.url = url;
      expect(component.hasCustomHeading).toBe(true, url);
    }
    for (const url of ['/products/charges/create']) {
      route.url = url;
      expect(component.hasCustomHeading).toBe(false, url);
    }
  });

  it('uses one heading throughout the tax and delinquency configuration flows', () => {
    for (const url of [
      '/system/configurations',
      '/system/audit-trails',
      '/system/configure-mc-tasks',
      '/system/external-events',
      '/system/entity-to-entity-mapping',
      '/system/hooks',
      '/system/hooks/create',
      '/system/data-tables/create',
      '/system/data-tables/QA/edit',
      '/system/hooks/1/edit',
      '/appusers/5',
      '/system/codes/3',
      '/system/codes/create',
      '/system/codes/3/edit',
      '/system/account-number-preferences/create',
      '/system/account-number-preferences/1',
      '/system/account-number-preferences/1/edit',
      '/profile',
      '/accounting/chart-of-accounts/gl-accounts/create',
      '/accounting/chart-of-accounts/gl-accounts/view/1',
      '/accounting/chart-of-accounts/gl-accounts/view/1/edit',
      '/appusers/5/edit',
      '/appusers/create',
      '/system/audit-trails/2072',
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
