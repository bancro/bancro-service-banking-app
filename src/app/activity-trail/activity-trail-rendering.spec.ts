import { ComponentFixture, TestBed, waitForAsync } from '@angular/core/testing';
import { of } from 'rxjs';
import { ActivityTrailModule } from './activity-trail.module';
import { ActivityTrailComponent } from './activity-trail.component';
import { ActivityTrailService } from './activity-trail.service';

describe('Activity Trail page rendering', () => {
  let fixture: ComponentFixture<ActivityTrailComponent>;
  let service: any;

  beforeEach(waitForAsync(() => {
    service = {
      summary: jasmine.createSpy('summary').and.returnValue(of({ today: 2 })),
      searchPage: jasmine.createSpy('searchPage').and.callFake((_filters: any, offset: number) => of({
        totalFilteredRecords: 350,
        pageItems: [{ id: `event-${offset}`, summary: `Activity ${offset}`, action: 'DEPOSIT',
          category: 'TELLER', username: 'test-user', status: 'SUCCESS', created_at: '2026-12-04T10:00:00' }]
      }))
    };
    TestBed.configureTestingModule({
      imports: [ActivityTrailModule], providers: [{ provide: ActivityTrailService, useValue: service }],
      errorOnUnknownElements: true, errorOnUnknownProperties: true
    }).compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(ActivityTrailComponent);
    fixture.detectChanges();
  });

  it('renders the real paginator and fetches the next backend page from its control', () => {
    const paginator: HTMLElement = fixture.nativeElement.querySelector('mat-paginator');
    expect(paginator.textContent).toContain('1 – 25 of 350');
    (paginator.querySelector('button[aria-label="Next page"]') as HTMLButtonElement).click();
    fixture.detectChanges();
    expect(service.searchPage.calls.mostRecent().args.slice(1)).toEqual([25, 25]);
    expect(paginator.textContent).toContain('26 – 50 of 350');
    expect(fixture.nativeElement.querySelector('.activity-row').textContent).toContain('Activity 25');
    expect(service.summary).toHaveBeenCalledTimes(1);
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
    fixture.detectChanges();
    expect(fixture.nativeElement.querySelector('.detail')).toBeNull();
  });
});
