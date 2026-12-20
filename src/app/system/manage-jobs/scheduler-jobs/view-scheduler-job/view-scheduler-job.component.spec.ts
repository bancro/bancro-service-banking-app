import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ActivatedRoute } from '@angular/router';
import { of } from 'rxjs';
import { SharedModule } from 'app/shared/shared.module';
import { AuthenticationService } from 'app/core/authentication/authentication.service';
import { ViewSchedulerJobComponent } from './view-scheduler-job.component';

describe('ViewSchedulerJobComponent', () => {
  let fixture: ComponentFixture<ViewSchedulerJobComponent>;
  let permissions: string[];
  let job: any;

  beforeEach(async () => {
    permissions = ['READ_SCHEDULER'];
    job = {
      jobId: 37,
      displayName: 'Synthetic daily processing',
      cronExpression: '0 0 1 * * ?',
      active: false,
      currentlyRunning: false,
      nextRunTime: null,
      lastRunHistory: null,
    };
    await TestBed.configureTestingModule({
      imports: [SharedModule],
      declarations: [ViewSchedulerJobComponent],
      providers: [
        { provide: ActivatedRoute, useValue: { data: of({ selectedJob: job }) } },
        { provide: AuthenticationService, useValue: { getCredentials: () => ({ permissions }) } },
      ],
      errorOnUnknownElements: true,
      errorOnUnknownProperties: true,
    }).compileComponents();
  });
  function render() {
    fixture = TestBed.createComponent(ViewSchedulerJobComponent);
    fixture.detectChanges();
  }
  afterEach(() => fixture?.destroy());
  it('renders a resolved inactive job with clear empty history and scheduling states', () => {
    render();
    const text = fixture.nativeElement.textContent;
    expect(text).toContain('Synthetic daily processing');
    expect(text).toContain('0 0 1 * * ?');
    expect(text).toContain('Inactive');
    expect(text).toContain('Not scheduled');
    expect(text).toContain('Never run');
    expect(text).toContain('Not run');
  });
  it('shows the last recorded outcome without claiming an inactive job is running', () => {
    job.lastRunHistory = { jobRunStartTime: '2026-12-03 01:00', status: 'success' };
    render();
    expect(fixture.nativeElement.textContent).toContain('03 December 2026 01:00:00');
    expect(fixture.nativeElement.textContent).toContain('success');
    expect(fixture.nativeElement.querySelector('.status-badge').textContent).toContain('Inactive');
  });
  it('keeps history available but hides schedule editing from read-only staff', () => {
    render();
    expect(fixture.nativeElement.textContent).toContain('Run history');
    expect(fixture.nativeElement.textContent).not.toContain('Edit schedule');
  });
  it('offers the schedule editor only with its update permission', () => {
    permissions = ['READ_SCHEDULER', 'UPDATE_SCHEDULER'];
    render();
    expect(fixture.nativeElement.textContent).toContain('Edit schedule');
  });
});
