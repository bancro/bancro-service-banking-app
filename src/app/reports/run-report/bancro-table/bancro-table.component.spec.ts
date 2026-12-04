import { ComponentFixture, TestBed, waitForAsync } from '@angular/core/testing';
import { of, Subject, throwError } from 'rxjs';
import { SharedModule } from '../../../shared/shared.module';
import { ReportsService } from '../../reports.service';
import { BancroReportTableComponent } from './bancro-table.component';

describe('BancroReportTableComponent export recovery', () => {
  let fixture: ComponentFixture<BancroReportTableComponent>;
  let component: BancroReportTableComponent;
  let reports: any;

  beforeEach(waitForAsync(() => {
    reports = {
      getPagedReportData: jasmine.createSpy('getPagedReportData').and.returnValue(of({
        data: [{ row: ['Sample customer'] }], totalFilteredRecords: 350,
        columnHeaders: [{ columnName: 'Name', columnDisplayType: 'VARCHAR' }]
      })),
      exportReport: jasmine.createSpy('exportReport').and.returnValue(throwError({ status: 500 }))
    };
    TestBed.configureTestingModule({
      imports: [SharedModule], providers: [{ provide: ReportsService, useValue: reports }]
    }).compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(BancroReportTableComponent);
    component = fixture.componentInstance;
    component.dataObject = { report: { name: 'Client Listing' }, formData: { R_selectoffice: 1 } };
    component.ngOnChanges();
    fixture.detectChanges();
  });

  it('retains rows, pagination and export actions after a failed PDF download', () => {
    component.exportFile('pdf');
    fixture.detectChanges();
    expect(component.exporting).toBe(false);
    expect(component.errorMessage).toBe('');
    expect(component.totalRows).toBe(350);
    expect(fixture.nativeElement.querySelector('table').textContent).toContain('Sample customer');
    expect(fixture.nativeElement.querySelector('mifosx-pagination')).toBeTruthy();
    expect(fixture.nativeElement.querySelector('[role="alert"]').textContent).toContain('Unable to export PDF');
    expect(fixture.nativeElement.textContent).toContain('Export CSV');
  });

  it('allows a CSV retry and prevents duplicate requests while it is pending', () => {
    component.exportFile('pdf');
    const pending = new Subject<Blob>();
    reports.exportReport.and.returnValue(pending);
    component.exportFile('csv');
    component.exportFile('csv');
    expect(component.exportError).toBe('');
    expect(component.exporting).toBe(true);
    expect(reports.exportReport).toHaveBeenCalledTimes(2);
    component.ngOnDestroy();
    expect(pending.observers.length).toBe(0);
  });
});
