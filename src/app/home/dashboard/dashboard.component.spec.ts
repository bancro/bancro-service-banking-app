import { recentPagesKey } from '../../core/utils/recent-pages';
import { Component, ChangeDetectionStrategy } from '@angular/core';
import { ComponentFixture, TestBed, waitForAsync } from '@angular/core/testing';
import { of, throwError } from 'rxjs';
import { SharedModule } from '../../shared/shared.module';
import { AuthenticationService } from '../../core/authentication/authentication.service';
import { HomeService } from '../home.service';
import { ActivityTrailService } from '../../activity-trail/activity-trail.service';
import { DashboardComponent } from './dashboard.component';

@Component({
  selector: 'mifosx-client-trends-bar',
  template: '',
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: false,
})
class TrendsStubComponent {}
@Component({
  selector: 'mifosx-amount-disbursed-pie',
  template: '',
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: false,
})
class DisbursementStubComponent {}
@Component({
  selector: 'mifosx-amount-collected-pie',
  template: '',
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: false,
})
class CollectionsStubComponent {}

describe('Overview recent pages and real report summaries', () => {
  let fixture: ComponentFixture<DashboardComponent>;
  let service: any;
  let activity: any;
  let permissions: string[];
  beforeEach(waitForAsync(() => {
    localStorage.setItem(
      recentPagesKey(91003),
      JSON.stringify([
        '/clients/1',
        '/clients/2',
        '/clients/3',
        '/clients/4',
        '/clients/5',
        '/clients/6',
        '/clients/7',
        '/clients/3',
        '/home',
        '/dashboard',
      ]),
    );
    permissions = ['ALL_FUNCTIONS'];
    activity = {
      searchPage: jasmine.createSpy().and.returnValue(
        of({
          pageItems: [{ summary: 'Customer created', created_at: new Date(2026, 11, 5, 10), category: 'CORE' }],
          totalFilteredRecords: 1,
        }),
      ),
    };
    service = {
      getTotalClients: jasmine.createSpy().and.returnValue(of({ totalElements: 1115 })),
      getLoanTrendsByDay: jasmine.createSpy().and.returnValue(of([{ lcount: 4 }, { lcount: 12 }])),
      getCollectedAmount: jasmine.createSpy().and.returnValue(of([{ pending: 0, collected: 2550 }])),
      getDisbursedAmount: jasmine.createSpy().and.returnValue(of([{ pending: 0, disbursed: 24000 }])),
    };
    TestBed.configureTestingModule({
      declarations: [DashboardComponent, TrendsStubComponent, DisbursementStubComponent, CollectionsStubComponent],
      imports: [SharedModule],
      providers: [
        { provide: ActivityTrailService, useValue: activity },
        { provide: HomeService, useValue: service },
        {
          provide: AuthenticationService,
          useValue: { getCredentials: () => ({ permissions, officeId: 19, userId: 91003 }) },
        },
      ],
      errorOnUnknownElements: true,
      errorOnUnknownProperties: true,
    }).compileComponents();
  }));
  function render() {
    fixture = TestBed.createComponent(DashboardComponent);
    fixture.detectChanges();
  }
  it('shows the latest five distinct pages in newest-first order and preserves stored history', () => {
    const stored = localStorage.getItem(recentPagesKey(91003));
    render();
    expect(fixture.componentInstance.recentActivities).toEqual([
      '/clients/3',
      '/clients/7',
      '/clients/6',
      '/clients/5',
      '/clients/4',
    ]);
    expect(fixture.nativeElement.querySelectorAll('.recent-list a').length).toBe(5);
    expect(localStorage.getItem(recentPagesKey(91003))).toBe(stored);
  });
  it('places recent pages and both charts in the same responsive row', () => {
    render();
    const row = fixture.nativeElement.querySelector('.overview-secondary');
    expect(row.querySelector('.activity-panel')).not.toBeNull();
    expect(row.querySelector('mifosx-amount-disbursed-pie')).not.toBeNull();
    expect(row.querySelector('mifosx-amount-collected-pie')).not.toBeNull();
  });
  it('keeps real report values in compact summary cards', () => {
    render();
    const cards = fixture.nativeElement.querySelectorAll('.metric-tile');
    expect(cards.length).toBe(3);
    expect(cards[0].textContent).toContain('1,115');
    expect(cards[1].textContent).toContain('16');
    expect(cards[2].textContent).toContain('2,550.00');
  });
  it('shows unavailable reports separately from valid zero values', () => {
    service.getTotalClients.and.returnValue(of({ totalElements: 0 }));
    service.getCollectedAmount.and.returnValue(throwError({ status: 403 }));
    render();
    const cards = fixture.nativeElement.querySelectorAll('.metric-tile');
    expect(cards[0].querySelector('strong').textContent.trim()).toBe('0');
    expect(cards[2].querySelector('strong').textContent.trim()).toBe('Unavailable');
  });
  it('loads only the two latest operational activities and renders functional quick actions', () => {
    render();
    expect(activity.searchPage).toHaveBeenCalledWith({}, 0, 2);
    expect(fixture.nativeElement.querySelector('.operational-row').textContent).toContain('Customer created');
    expect(fixture.nativeElement.querySelectorAll('.quick-action').length).toBe(4);
    expect(fixture.nativeElement.querySelector('.quick-action.primary').getAttribute('href')).toBe('/clients/create');
  });
  it('does not request restricted activity and hides unauthorized quick actions', () => {
    permissions = ['READ_CLIENT'];
    render();
    expect(activity.searchPage).not.toHaveBeenCalled();
    expect(fixture.nativeElement.querySelector('.operational-activity')).toBeNull();
    expect(fixture.nativeElement.querySelector('.quick-action.primary')).toBeNull();
  });
  it('keeps a payment checker on a usable Overview without requesting restricted banking figures', () => {
    permissions = ['READ_BANCRO_PAYMENT', 'UPDATE_BANCRO_OPERATIONS'];
    render();
    expect(service.getTotalClients).not.toHaveBeenCalled();
    expect(service.getLoanTrendsByDay).not.toHaveBeenCalled();
    expect(service.getCollectedAmount).not.toHaveBeenCalled();
    expect(service.getDisbursedAmount).not.toHaveBeenCalled();
    expect(fixture.nativeElement.querySelector('mifosx-client-trends-bar')).toBeNull();
    expect(fixture.nativeElement.querySelector('.quick-action').textContent).toContain('Payment request');
  });
  it('uses the authenticated office for summary reports rather than Head Office', () => {
    render();
    expect(service.getLoanTrendsByDay).toHaveBeenCalledWith(19);
    expect(service.getCollectedAmount).toHaveBeenCalledWith(19);
  });
  it('reports failed activity loading without fabricating operational events', () => {
    activity.searchPage.and.returnValue(throwError({ status: 500 }));
    render();
    expect(fixture.nativeElement.querySelectorAll('.operational-row').length).toBe(0);
    expect(fixture.nativeElement.querySelector('.activity-message').textContent).toContain('could not be loaded');
  });
  it('handles malformed or non-array stored history without breaking Overview', () => {
    for (const stored of ['broken JSON', '{}', 'null']) {
      localStorage.setItem(recentPagesKey(91003), stored);
      render();
      expect(fixture.nativeElement.querySelector('.empty-workspace').textContent).toContain('Pages you open');
      fixture.destroy();
    }
  });
  it('opens the named reports behind loan and collection summary cards', () => {
    render();
    const urls = Array.from(fixture.nativeElement.querySelectorAll('a')).map((a: HTMLAnchorElement) =>
      decodeURIComponent(a.getAttribute('href') || ''),
    );
    expect(urls.some((url) => url.includes('/reports/run/LoanTrendsByDay'))).toBe(true);
    expect(urls.some((url) => url.includes('/reports/run/Demand Vs Collection'))).toBe(true);
  });
});
