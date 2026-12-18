import { ComponentFixture, TestBed, waitForAsync, fakeAsync, tick } from '@angular/core/testing';
import { ActivatedRoute, Router } from '@angular/router';
import { of } from 'rxjs';
import { SharedModule } from '../../../shared/shared.module';
import { SettingsService } from '../../../settings/settings.service';
import { RepaymentScheduleTabComponent } from './repayment-schedule-tab.component';

describe('Repayment schedule download and preview', () => {
  let fixture: ComponentFixture<RepaymentScheduleTabComponent>;
  beforeEach(waitForAsync(() => {
    TestBed.configureTestingModule({
      declarations: [RepaymentScheduleTabComponent],
      imports: [SharedModule],
      providers: [
        {
          provide: ActivatedRoute,
          useFactory: (router: Router) => ({
            ...router.routerState.root,
            parent: {
              data: of({
                loanDetailsData: {
                  id: 26,
                  currency: { code: 'NGN' },
                  repaymentSchedule: {
                    periods: [
                      {
                        period: 1,
                        dueDate: [2027, 1, 3],
                        principalDue: 250,
                        totalDueForPeriod: 250,
                        totalPaidForPeriod: 100,
                        totalOutstandingForPeriod: 150,
                      },
                    ],
                    totalWaived: 0,
                    totalPrincipalExpected: 250,
                    totalRepaymentExpected: 250,
                    totalRepayment: 100,
                    totalOutstanding: 150,
                  },
                },
              }),
            },
          }),
          deps: [Router],
        },
        { provide: SettingsService, useValue: { dateFormat: 'dd MMMM yyyy', language: { code: 'en' }, decimals: '2' } },
      ],
      errorOnUnknownElements: true,
      errorOnUnknownProperties: true,
    }).compileComponents();
  }));
  beforeEach(() => {
    fixture = TestBed.createComponent(RepaymentScheduleTabComponent);
    fixture.detectChanges();
  });
  it('renders a labelled CSV download with its SVG icon and all loaded rows', () => {
    const page: HTMLElement = fixture.nativeElement;
    expect(page.querySelector('button').textContent).toContain('Download CSV');
    expect(page.querySelector('button svg')).not.toBeNull();
    expect(page.querySelectorAll('tbody tr').length).toBe(1);
    expect(page.querySelector('.schedule-scroll').getAttribute('tabindex')).toBe('0');
  });
  it('downloads a CSV blob, sets the actual loan filename and releases its object URL', fakeAsync(() => {
    const create = spyOn(URL, 'createObjectURL').and.returnValue('blob:schedule');
    const revoke = spyOn(URL, 'revokeObjectURL');
    let filename = '';
    spyOn(HTMLAnchorElement.prototype, 'click').and.callFake(function (this: HTMLAnchorElement) {
      filename = this.download;
    });
    fixture.componentInstance.downloadRepayment();
    expect(create.calls.mostRecent().args[0] instanceof Blob).toBe(true);
    expect(filename).toBe('repayment_schedule_26.csv');
    expect(document.querySelector('a[download="repayment_schedule_26.csv"]')).toBeNull();
    tick(1000);
    expect(revoke).toHaveBeenCalledWith('blob:schedule');
  }));
  it('reports download failure and keeps the schedule available for retry', () => {
    spyOn(URL, 'createObjectURL').and.throwError('Blocked download');
    fixture.componentInstance.downloadRepayment();
    fixture.detectChanges();
    expect(fixture.nativeElement.querySelector('[role="alert"]').textContent).toContain('Unable to download');
    expect(fixture.nativeElement.querySelector('table')).not.toBeNull();
  });
  it('does not offer a saved-loan export while editing a proposed schedule', () => {
    fixture.componentInstance.forEditing = true;
    fixture.detectChanges();
    expect(fixture.nativeElement.querySelector('.schedule-heading button')).toBeNull();
    expect(fixture.nativeElement.querySelector('table')).not.toBeNull();
  });
  it('disables download when there are no schedule periods', () => {
    fixture.componentInstance.repaymentScheduleDetails.periods = [];
    fixture.detectChanges();
    expect(fixture.nativeElement.querySelector('.schedule-heading button').disabled).toBe(true);
  });
});
