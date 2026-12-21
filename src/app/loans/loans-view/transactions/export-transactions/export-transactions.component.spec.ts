import { ComponentFixture, TestBed, waitForAsync } from '@angular/core/testing';
import { ActivatedRoute, Router } from '@angular/router';
import { of } from 'rxjs';
import { SharedModule } from '../../../../shared/shared.module';
import { SettingsService } from '../../../../settings/settings.service';
import { ReportsService } from '../../../../reports/reports.service';
import { ExportTransactionsComponent } from './export-transactions.component';

describe('Loan account report filters', () => {
  let component: ExportTransactionsComponent;
  let fixture: ComponentFixture<ExportTransactionsComponent>;
  let reports: any;
  beforeEach(waitForAsync(() => {
    reports = {
      getPagedReportData: jasmine.createSpy().and.returnValue(
        of({
          data: [],
          totalFilteredRecords: 0,
          columnHeaders: [],
        }),
      ),
    };
    TestBed.configureTestingModule({
      declarations: [ExportTransactionsComponent],
      imports: [SharedModule],
      providers: [
        {
          provide: ActivatedRoute,
          useFactory: (router: Router) => ({
            ...router.routerState.root,
            parent: {
              parent: {
                snapshot: {
                  data: {
                    loanDetailsData: {
                      id: 26,
                      accountNo: 'LN-QA-26',
                      timeline: { actualDisbursementDate: [2026, 12, 3] },
                    },
                  },
                },
              },
            },
          }),
          deps: [Router],
        },
        { provide: SettingsService, useValue: { businessDate: new Date(2026, 11, 5), decimals: '2' } },
        { provide: ReportsService, useValue: reports },
      ],
      errorOnUnknownElements: true,
      errorOnUnknownProperties: true,
    }).compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(ExportTransactionsComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('uses native labelled dates with the loan start and business date prefilled', () => {
    expect(component.transactionsReportForm.value).toEqual({ fromDate: '2026-12-03', toDate: '2026-12-05' });
    expect(fixture.nativeElement.querySelectorAll('input[type=date]').length).toBe(2);
    expect(fixture.nativeElement.querySelector('mat-form-field')).toBeNull();
    expect(fixture.nativeElement.querySelector('button[type=submit] svg')).not.toBeNull();
  });
  it('passes the account number and dates to the paged Bancro report', () => {
    component.generate();
    fixture.detectChanges();
    expect(reports.getPagedReportData).toHaveBeenCalledWith(
      'Client Loan Account Schedule',
      {
        R_selectloan: 'LN-QA-26',
        R_startdate: '2026-12-03',
        R_enddate: '2026-12-05',
      },
      0,
      100,
    );
  });
  it('removes a prior report when filters change so exports cannot use stale dates', () => {
    component.generate();
    fixture.detectChanges();
    expect(fixture.nativeElement.querySelector('mifosx-bancro-report-table')).not.toBeNull();
    component.transactionsReportForm.patchValue({ fromDate: '2026-12-04' });
    fixture.detectChanges();
    expect(component.dataObject).toBeNull();
    expect(fixture.nativeElement.querySelector('mifosx-bancro-report-table')).toBeNull();
  });
  it('rejects reversed, impossible, too-early and future date ranges before requesting a report', () => {
    for (const dates of [
      { fromDate: '2026-12-05', toDate: '2026-12-03' },
      { fromDate: '2026-02-30', toDate: '2026-12-05' },
      { fromDate: '1999-12-31', toDate: '2026-12-05' },
      { fromDate: '2026-12-03', toDate: '2026-12-06' },
    ]) {
      component.transactionsReportForm.patchValue(dates);
      component.generate();
      fixture.detectChanges();
      expect(component.dataObject).toBeNull();
      expect(fixture.nativeElement.querySelector('[role=alert]')).not.toBeNull();
      expect(fixture.nativeElement.querySelector('button[type=submit]').disabled).toBe(true);
    }
    expect(reports.getPagedReportData).not.toHaveBeenCalled();
  });
  it('blocks missing dates or an unidentified account', () => {
    component.transactionsReportForm.patchValue({ fromDate: '' });
    component.generate();
    expect(component.transactionsReportForm.invalid).toBe(true);
    component.transactionsReportForm.patchValue({ fromDate: '2026-12-03' });
    component.loansAccountId = '';
    component.generate();
    fixture.detectChanges();
    expect(component.dataObject).toBeNull();
    expect(fixture.nativeElement.textContent).toContain('could not be identified');
  });
});
