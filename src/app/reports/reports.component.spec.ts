import { ComponentFixture, TestBed, waitForAsync } from '@angular/core/testing';
import { ActivatedRoute } from '@angular/router';
import { BehaviorSubject, of } from 'rxjs';
import { SharedModule } from '../shared/shared.module';
import { ReportsComponent } from './reports.component';

describe('Native report library', () => {
  let fixture: ComponentFixture<ReportsComponent>;
  let params: BehaviorSubject<any>;
  beforeEach(waitForAsync(() => {
    params = new BehaviorSubject({});
    const reports = [
      { id: 1, reportName: 'Client Listing', reportCategory: 'Client', reportType: 'Bancro' },
      { id: 2, reportName: 'Loan Listing', reportCategory: 'Loan', reportType: 'Bancro' },
      { id: 3, reportName: 'Disabled report', reportCategory: 'Client', reportType: 'Table', useReport: false },
    ];
    TestBed.configureTestingModule({
      imports: [SharedModule],
      declarations: [ReportsComponent],
      providers: [{ provide: ActivatedRoute, useValue: { data: of({ reports }), params } }],
    }).compileComponents();
  }));
  beforeEach(() => {
    fixture = TestBed.createComponent(ReportsComponent);
    fixture.detectChanges();
  });
  it('keeps disabled definitions out and exposes keyboard-accessible report routes', () => {
    const links = fixture.nativeElement.querySelectorAll('.report-name');
    expect(links.length).toBe(2);
    expect(links[0].getAttribute('href')).toContain('/reports/run/Client%20Listing');
    expect(fixture.nativeElement.querySelector('mat-table, mat-form-field')).toBeNull();
  });
  it('combines search and category updates from sidebar routing', () => {
    fixture.componentInstance.applyFilter(' listing ');
    params.next({ filter: 'Loan' });
    fixture.detectChanges();
    expect(fixture.componentInstance.filteredReports.map((r) => r.id)).toEqual([2]);
    params.next({});
    fixture.detectChanges();
    expect(fixture.componentInstance.filteredReports.length).toBe(2);
  });
  it('resets pagination when search changes and sorts the filtered results', () => {
    const component = fixture.componentInstance;
    component.changePage({ pageIndex: 1, pageSize: 1, length: 2 });
    expect(component.visibleReports[0].id).toBe(2);
    component.applyFilter('missing');
    fixture.detectChanges();
    expect(component.pageIndex).toBe(0);
    expect(fixture.nativeElement.textContent).toContain('No matching reports');
    component.applyFilter('');
    component.sortBy('reportName');
    expect(component.visibleReports[0].id).toBe(2);
    expect(component.sortDirection('reportName')).toBe('descending');
  });
});
