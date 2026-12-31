import { WebAppComponent } from '../web-app.component';
import { NavigationEnd, NavigationError } from '@angular/router';
import { ReactivateClientComponent } from '../clients/clients-view/client-actions/reactivate-client/reactivate-client.component';
import { CloseClientComponent } from '../clients/clients-view/client-actions/close-client/close-client.component';
import { ActivateClientComponent } from '../clients/clients-view/client-actions/activate-client/activate-client.component';
import { CentersService } from '../centers/centers.service';
import { NotificationsTrayComponent } from '../shared/notifications-tray/notifications-tray.component';
import { IdentitiesTabComponent } from '../clients/clients-view/identities-tab/identities-tab.component';
import { DatePipe } from '@angular/common';
import { of, Subject } from 'rxjs';
import { AmountCollectedPieComponent } from './dashboard/amount-collected-pie/amount-collected-pie.component';
import { AmountDisbursedPieComponent } from './dashboard/amount-disbursed-pie/amount-disbursed-pie.component';
import { ClientsService } from '../clients/clients.service';
import { UntypedFormBuilder } from '@angular/forms';
import { Dates } from '../core/utils/dates';
import { ClientTrendsBarComponent } from './dashboard/client-trends-bar/client-trends-bar.component';
import { ReconciliationComponent } from '../reconciliation/reconciliation.component';
import { TransferClientComponent } from '../clients/clients-view/client-actions/transfer-client/transfer-client.component';
import { ActivateCenterComponent } from '../centers/centers-view/center-actions/activate-center/activate-center.component';
import { DashboardComponent } from './dashboard/dashboard.component';
import {
  recentPagesKey,
  recordRecentPage,
  recentPageLabel,
  readRecentPages,
  removeRecentPage,
} from '../core/utils/recent-pages';

describe('PDF UI regression behaviour', () => {
  const settings: any = { businessDate: new Date(2026, 11, 18), language: { code: 'en' }, dateFormat: 'yyyy-MM-dd' };
  const dates = new Dates(new DatePipe('en'));
  it('lists overlapping read/unread notification IDs once, preferring unread', () => {
    const component = new NotificationsTrayComponent({} as any, {} as any, {} as any);
    component.unreadNotifications = [{ id: 7 }, { id: '7' }, { id: 8 }];
    component.readNotifications = [{ id: 7 }, { id: 9 }, { id: 9 }];
    component.setNotifications();
    expect(component.unreadNotifications.map((x) => x.id)).toEqual([7, 8]);
    expect(component.displayedReadNotifications.map((x) => x.id)).toEqual([9]);
  });
  it('formats microsecond notification timestamps without exposing raw values', () => {
    const component = new NotificationsTrayComponent({} as any, {} as any, {} as any);
    expect(component.notificationTime('2026-12-31 08:39:41.359555')).toBe('31 Dec 2026, 08:39');
    expect(component.notificationTime('invalid')).toBe('Time unavailable');
  });
  it('separates an evidence filename from a concatenated legacy name without changing the record', () => {
    const document = { fileName: 'sample.pdf', name: 'sample.pdfNIN slip' };
    expect(IdentitiesTabComponent.prototype.evidenceLabel(document)).toBe('sample.pdf – NIN slip');
    expect(document.name).toBe('sample.pdfNIN slip');
    expect(IdentitiesTabComponent.prototype.evidenceLabel({ fileName: 'sample.pdf', name: 'sample.pdf' })).toBe(
      'sample.pdf',
    );
  });
  it('ends trend labels before the business date and gives readable week ranges', () => {
    const component = new ClientTrendsBarComponent({} as any, { data: of({ offices: [] }) } as any, dates, settings);
    expect(component.getLabels('Day').slice(-1)).toEqual(['17/12']);
    component.timescale.setValue('Week');
    expect(component.displayLabels(component.getLabels('Week')).slice(-1)[0]).toContain('Dec 2026');
  });
  it('does not plot calendar-date totals against a different business date', () => {
    const service: any = {
      getClientTrendsByDay: () => of([{ days: '2026-12-30', count: 1 }]),
      getLoanTrendsByDay: () => of([]),
    };
    const component = new ClientTrendsBarComponent(service, { data: of({ offices: [] }) } as any, dates, {
      ...settings,
      businessDate: new Date(2000, 0, 1),
    });
    spyOn(component, 'setChart');
    component.ngOnInit();
    expect(component.setChart).not.toHaveBeenCalled();
    expect(component.hideOutput).toBe(true);
    expect(component.error).toContain('differs from the business date');
    component.ngOnDestroy();
  });
  for (const ComponentType of [AmountCollectedPieComponent, AmountDisbursedPieComponent]) {
    it(`keeps currency metadata out of ${ComponentType.name} totals and clears stale totals`, () => {
      let rows: any[] = [{ currencyCode: 'NGN', pending: 1200, paid: 800 }];
      const service: any = { getCollectedAmount: () => of(rows), getDisbursedAmount: () => of(rows) };
      const component = new ComponentType(service, { data: of({ offices: [] }) } as any);
      spyOn(component, 'setChart');
      component.ngOnInit();
      expect(component.amounts).toEqual([1200, 800]);
      expect(component.reportCurrency).toBe('NGN');
      expect(component.setChart).toHaveBeenCalledWith([1200, 800]);
      rows = [];
      component.officeId.setValue(2);
      expect(component.amounts).toEqual([]);
      expect(component.reportCurrency).toBe('');
      component.ngOnDestroy();
    });
  }
  it('distinguishes completed customer commands from requests queued for approval', () => {
    let result: any = { resourceId: 42 };
    const alerts: any = { alert: jasmine.createSpy('alert') };
    const service = new ClientsService({ post: () => of(result) } as any, alerts);
    service.executeClientCommand('42', 'activate', {}).subscribe();
    expect(alerts.alert.calls.mostRecent().args[0].message).toContain('completed');
    result = { commandId: 7 };
    service.executeClientCommand('42', 'activate', {}).subscribe();
    expect(alerts.alert.calls.mostRecent().args[0].message).toContain('submitted for approval');
  });
  it('uses year-qualified business-date periods across year boundaries', () => {
    const service: any = {
      getClientTrendsByDay: () => of([{ periodStart: '2025-12-31', count: 2 }]),
      getLoanTrendsByDay: () => of([{ periodStart: '2026-01-01', lcount: 3 }]),
    };
    const component = new ClientTrendsBarComponent(service, { data: of({ offices: [] }) } as any, dates, {
      ...settings,
      businessDate: new Date(2026, 0, 2),
    });
    spyOn(component, 'setChart');
    component.ngOnInit();
    const args = (component.setChart as jasmine.Spy).calls.mostRecent().args;
    expect(args[0].slice(-2)).toEqual(['2025-12-31', '2026-01-01']);
    expect(args[1].slice(-2)).toEqual([2, 0]);
    expect(args[2].slice(-2)).toEqual([0, 3]);
    expect(component.error).toBe('');
    component.ngOnDestroy();
  });
  it('starts reconciliation at the business date and round-trips picker dates without UTC shifts', () => {
    const component = new ReconciliationComponent({} as any, {} as any, {} as any, settings);
    expect(component.toDate).toBe('2026-12-18');
    expect(component.fromDate).toBe('2026-12-11');
    component.toDateValue = new Date(2026, 11, 20);
    expect(component.toDate).toBe('2026-12-20');
    component.fromDateValue = new Date('invalid');
    expect(component.fromDate).toBe('');
  });
  it('blocks same-office transfers and preserves the entered note', () => {
    const execute = jasmine.createSpy('execute');
    const route: any = {
      data: of({ clientActionData: [{ id: 1, name: 'Head Office' }] }),
      parent: {
        snapshot: { params: { clientId: 42 }, data: { clientViewData: { officeId: 1, activationDate: [2026, 1, 1] } } },
      },
    };
    const component = new TransferClientComponent(
      new UntypedFormBuilder(),
      { executeClientCommand: execute } as any,
      dates,
      route,
      {} as any,
      settings,
    );
    component.ngOnInit();
    component.transferClientForm.setValue({
      destinationOfficeId: 1,
      transferDate: new Date(2026, 11, 18),
      note: 'Keep this note',
    });
    component.submit();
    expect(execute).not.toHaveBeenCalled();
    expect(component.transferClientForm.get('destinationOfficeId').hasError('sameOffice')).toBe(true);
    expect(component.transferClientForm.value.note).toBe('Keep this note');
    component.transferClientForm.get('destinationOfficeId').setValue(2);
    expect(component.transferClientForm.valid).toBe(true);
  });
  it('returns an activated center to its General tab', () => {
    const router: any = { navigate: jasmine.createSpy('navigate') };
    const component = new ActivateCenterComponent(
      new UntypedFormBuilder(),
      { executeCenterActionCommand: () => of({ resourceId: 42 }) } as any,
      settings,
      dates,
      { parent: { snapshot: { params: { centerId: 42 } } } } as any,
      router,
    );
    component.ngOnInit();
    component.submit();
    expect(router.navigate).toHaveBeenCalledWith(['/centers', 42, 'general']);
  });
  it('makes activity codes readable without inventing missing names', () => {
    expect(DashboardComponent.prototype.activityLabel({ summary: 'WAIVE CLIENTCHARGE', entity_id: 570 })).toBe(
      'Waived customer charge — Record 570',
    );
  });
  it('keeps recent labels user-scoped and removes failed destinations', () => {
    const id = 991999;
    try {
      recordRecentPage(id, '/clients/570/general', 'Synthetic customer — General');
      expect(recentPageLabel(id, '/clients/570/general')).toBe('Synthetic customer — General');
      expect(recentPageLabel(id + 1, '/clients/570/general')).not.toContain('Synthetic');
      removeRecentPage(id, '/clients/570/general');
      expect(readRecentPages(id)).toEqual([]);
    } finally {
      localStorage.removeItem(recentPagesKey(id));
      localStorage.removeItem(recentPagesKey(id) + ':labels');
    }
  });
  for (const [ComponentType, formName, value] of [
    [ActivateClientComponent, 'activateClientForm', { activationDate: new Date(2026, 11, 18) }],
    [CloseClientComponent, 'closeClientForm', { closureDate: new Date(2026, 11, 18), closureReasonId: 1 }],
    [ReactivateClientComponent, 'reactivateClientForm', { reactivationDate: new Date(2026, 11, 18) }],
  ] as any[]) {
    it(`shows pending feedback and prevents duplicate ${ComponentType.name} submissions without mutating dates`, () => {
      const response = new Subject<any>();
      const service = { executeClientCommand: jasmine.createSpy().and.returnValue(response) };
      const router = { navigate: jasmine.createSpy() };
      const route = {
        data: of({ clientActionData: { narrations: [] } }),
        parent: { snapshot: { params: { clientId: 999 } } },
      };
      const component = new ComponentType(new UntypedFormBuilder(), service, dates, route, router, settings);
      component.ngOnInit();
      component[formName].setValue(value);
      component.submit();
      component.submit();
      expect(service.executeClientCommand).toHaveBeenCalledTimes(1);
      expect(component.busy).toBe(true);
      expect(component[formName].value).toEqual(value);
      expect(router.navigate).not.toHaveBeenCalled();
      response.next({ resourceId: 999 });
      response.complete();
      expect(component.busy).toBe(false);
      expect(router.navigate).toHaveBeenCalledTimes(1);
    });
  }
  it('distinguishes center activation from approval queuing', () => {
    let result: any = { resourceId: 999 };
    const alerts: any = { alert: jasmine.createSpy() };
    const service = new CentersService({ post: () => of(result) } as any, alerts);
    service.executeCenterActionCommand('999', 'activate', {}).subscribe();
    expect(alerts.alert.calls.mostRecent().args[0].message).toContain('Activation completed');
    result = { commandId: 1 };
    service.executeCenterActionCommand('999', 'activate', {}).subscribe();
    expect(alerts.alert.calls.mostRecent().args[0].message).toContain('approval');
  });

  it('records resolved customer labels and removes wildcard and failed resolver destinations', () => {
    const events = new Subject<any>();
    const alerts = new Subject<any>();
    const languages = new Subject<any>();
    const id = 991998;
    const router: any = { events, url: '/clients/999/general' };
    const route: any = {
      snapshot: {
        data: { clientViewData: { displayName: 'Synthetic person' } },
        firstChild: { data: { title: 'General' } },
      },
    };
    const translate: any = {
      addLangs: () => {},
      use: () => {},
      onLangChange: languages,
      instant: (value: string) => value,
    };
    const settingsMock: any = {
      setDefaultLanguage: () => {},
      setDateFormat: () => {},
      setBusinessDate: () => {},
      setServers: () => {},
      setTenantIdentifier: () => {},
      setTenantIdentifiers: () => {},
    };
    const component = new WebAppComponent(
      router,
      route,
      {} as any,
      translate,
      { getTheme: (): any => null } as any,
      {} as any,
      { alertEvent: alerts } as any,
      settingsMock,
      { getCredentials: () => ({ userId: id }) } as any,
      dates,
    );
    try {
      component.ngOnInit();
      events.next(new NavigationEnd(1, router.url, router.url));
      expect(recentPageLabel(id, router.url)).toBe('Synthetic person \u2014 General');
      router.url = '/overview';
      recordRecentPage(id, router.url);
      route.snapshot = { data: {}, routeConfig: { path: '**' } };
      events.next(new NavigationEnd(2, router.url, router.url));
      expect(readRecentPages(id)).not.toContain('/overview');
      events.next(new NavigationError(3, '/clients/999/general', { status: 404 }));
      expect(readRecentPages(id)).not.toContain('/clients/999/general');
    } finally {
      events.complete();
      alerts.complete();
      languages.complete();
      localStorage.removeItem(recentPagesKey(id));
      localStorage.removeItem(recentPagesKey(id) + ':labels');
    }
  });
  for (const ComponentType of [AmountCollectedPieComponent, AmountDisbursedPieComponent]) {
    it(`supports any returned currency code in ${ComponentType.name}, including three-decimal currencies`, () => {
      const rows = [
        { pending: 12, paid: 3, currencyCode: 'NGN' },
        { pending: 40, paid: 5, currencyCode: 'USD' },
        { pending: 70, paid: 9, currencyCode: 'EUR' },
        { pending: 1.234, paid: 5.678, currencyCode: 'KWD', currencyDigits: 3 },
      ];
      const service: any = { getCollectedAmount: () => of(rows), getDisbursedAmount: () => of(rows) };
      const component = new ComponentType(service, { data: of({ offices: [] }) } as any);
      spyOn(component, 'setChart');
      component.ngOnInit();
      expect(component.currencyRows.length).toBe(4);
      for (const row of rows) {
        component.selectCurrency(row);
        expect(component.reportCurrency).toBe(row.currencyCode);
        expect(component.amounts).toEqual([row.pending, row.paid]);
      }
      component.ngOnDestroy();
    });
  }
  it('renders integer ticks with the installed chart library', () => {
    const canvas = document.createElement('canvas');
    canvas.id = 'client-trends-bar';
    document.body.appendChild(canvas);
    const component = new ClientTrendsBarComponent({} as any, { data: of({ offices: [] }) } as any, dates, settings);
    try {
      component.setChart(['Day 1', 'Day 2'], [0, 2], [0, 1]);
      const ticks = component.chart.scales.y.ticks.map((tick: any) => tick.value);
      expect(ticks).toEqual([2, 1, 0]);
    } finally {
      component.ngOnDestroy();
      canvas.remove();
    }
  });
});
