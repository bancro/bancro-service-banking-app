import { ComponentFixture, TestBed, waitForAsync } from '@angular/core/testing';
import { HttpTestingController } from '@angular/common/http/testing';
import { ActivityTrailModule } from './activity-trail.module';
import { ActivityTrailComponent } from './activity-trail.component';

describe('Activity Trail page rendering', () => {
  let fixture: ComponentFixture<ActivityTrailComponent>;
  let http: HttpTestingController;

  beforeEach(waitForAsync(() => {
    TestBed.configureTestingModule({
      imports: [ActivityTrailModule],
      errorOnUnknownElements: true, errorOnUnknownProperties: true
    }).compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(ActivityTrailComponent);
    http = TestBed.inject(HttpTestingController);
    fixture.detectChanges();
    http.expectOne('/bancro/activity/summary').flush({ today: 2 });
    flushPage(0);
  });

  afterEach(() => http.verify());

  function flushPage(offset: number): void {
    const request = http.expectOne(r => r.url === '/bancro/activity');
    expect(request.request.params.get('offset')).toBe(String(offset));
    expect(request.request.params.get('limit')).toBe('25');
    request.flush({ totalFilteredRecords: 350,
      pageItems: [{ id: `event-${offset}`, summary: `Activity ${offset}`, action: 'DEPOSIT',
        category: 'TELLER', username: 'test-user', status: 'SUCCESS', created_at: [2026, 12, 4, 10, 23, 45] }]
    });
    fixture.detectChanges();
  }

  it('renders the real paginator and fetches the next backend page from its control', () => {
    const paginator: HTMLElement = fixture.nativeElement.querySelector('mat-paginator');
    expect(paginator.textContent).toContain('1 – 25 of 350');
    (paginator.querySelector('button[aria-label="Next page"]') as HTMLButtonElement).click();
    flushPage(25);
    expect(paginator.textContent).toContain('26 – 50 of 350');
    expect(fixture.nativeElement.querySelector('.activity-row').textContent).toContain('Activity 25');
    http.expectNone('/bancro/activity/summary');
    expect(fixture.nativeElement.querySelector('.activity-row').textContent).toContain('2026');
  });

  it('uses a native activity button and clears the selected detail on page navigation', () => {
    const row: HTMLButtonElement = fixture.nativeElement.querySelector('.activity-row');
    expect(row.tagName).toBe('BUTTON');
    expect(row.type).toBe('button');
    row.click();
    fixture.detectChanges();
    expect(fixture.nativeElement.querySelector('.activity-layout.has-detail')).toBeTruthy();
    expect(fixture.nativeElement.querySelector('.detail')).toBeTruthy();
    (fixture.nativeElement.querySelector('button[aria-label="Next page"]') as HTMLButtonElement).click();
    flushPage(25);
    expect(fixture.nativeElement.querySelector('.detail')).toBeNull();
  });
});
