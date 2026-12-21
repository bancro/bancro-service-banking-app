import { TestBed } from '@angular/core/testing';
import { ActivatedRoute, Router } from '@angular/router';
import { MatDialog } from '@angular/material/dialog';
import { of, Subject } from 'rxjs';
import { SharedModule } from 'app/shared/shared.module';
import { AuthenticationService } from 'app/core/authentication/authentication.service';
import { SystemService } from 'app/system/system.service';

/** Exercise the real templates against the resolver and service contracts. */
export function reportEditorTests(componentType: any, editing: boolean) {
  let fixture: any;
  let component: any;
  let api: any;
  let dialogs: any;
  let router: Router;
  let response: Subject<any>;
  let report: any;
  const parameter = { id: 8, parameterId: 3, parameterName: 'Office', reportParameterName: 'officeId' };

  beforeEach(async () => {
    report = {
      id: 91,
      reportName: 'Synthetic report',
      reportType: 'Table',
      reportCategory: 'Client',
      reportSql: 'select 1',
      coreReport: false,
      useReport: true,
      reportParameters: [{ ...parameter }],
      allowedParameters: [{ id: 3, parameterName: 'Office' }],
      allowedReportTypes: ['Table', 'Chart'],
      allowedReportSubTypes: ['Bar'],
    };
    response = new Subject();
    api = {
      createReport: jasmine.createSpy('createReport').and.returnValue(response),
      updateReport: jasmine.createSpy('updateReport').and.returnValue(response),
    };
    dialogs = { open: jasmine.createSpy('open').and.returnValue({ afterClosed: () => of(undefined) }) };
    await TestBed.configureTestingModule({
      imports: [SharedModule],
      declarations: [componentType],
      providers: [
        {
          provide: ActivatedRoute,
          useValue: { data: of({ report, reportTemplate: report }), snapshot: { params: {} } },
        },
        { provide: SystemService, useValue: api },
        { provide: MatDialog, useValue: dialogs },
        { provide: AuthenticationService, useValue: { getCredentials: () => ({ permissions: ['ALL_FUNCTIONS'] }) } },
      ],
    }).compileComponents();
    router = TestBed.inject(Router);
    spyOn(router, 'navigate').and.returnValue(Promise.resolve(true));
    fixture = TestBed.createComponent(componentType);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('renders resolved options and validates required fields', () => {
    expect(fixture.nativeElement.textContent).toContain('Report Name');
    component.reportForm.patchValue({ reportName: '', reportType: 'Table', reportSql: '' });
    component.reportParametersData = [{ ...parameter }];
    component.isReportParametersChanged = true;
    fixture.detectChanges();
    const submit = Array.from(fixture.nativeElement.querySelectorAll('button')).find((b: any) =>
      b.textContent.includes('Submit'),
    ) as HTMLButtonElement;
    expect(submit.disabled).toBe(true);
    component.submit();
    expect(api.createReport).not.toHaveBeenCalled();
    expect(api.updateReport).not.toHaveBeenCalled();
  });

  it('dismisses add, edit and delete without modifying parameters', () => {
    component.reportParametersData = [{ ...parameter }];
    component.setReportParameters();
    component.addReportParameter();
    component.editReportParameter(component.reportParametersData[0]);
    component.deleteReportParameter(component.reportParametersData[0]);
    expect(component.reportParametersData).toEqual([parameter]);
  });

  it('does not remove the last parameter when a stale row is confirmed for deletion', () => {
    component.reportParametersData = [{ ...parameter }];
    component.setReportParameters();
    dialogs.open.and.returnValue({ afterClosed: () => of({ delete: true }) });
    component.deleteReportParameter({ ...parameter, id: 99 });
    expect(component.reportParametersData).toEqual([parameter]);
  });

  it('updates the table and its row count after adding a valid parameter', async () => {
    component.reportParametersData = [];
    component.setReportParameters();
    dialogs.open.and.returnValue({ afterClosed: () => of({ parameterName: 3, reportParameterName: 'officeId' }) });
    component.addReportParameter();
    fixture.detectChanges();
    await fixture.whenStable();
    fixture.detectChanges();
    expect(component.dataSource.data.length).toBe(1);
    expect(component.paginator.length).toBe(1);
    expect(fixture.nativeElement.textContent).toContain('officeId');
  });

  it('ignores a parameter which is no longer in the allowed options', () => {
    const before = JSON.stringify(component.reportParametersData);
    dialogs.open.and.returnValue({ afterClosed: () => of({ parameterName: 999 }) });
    component.addReportParameter();
    expect(JSON.stringify(component.reportParametersData)).toBe(before);
  });

  it('saves once without stripping labels from the displayed rows and recovers from failure', () => {
    component.reportForm.patchValue({ reportName: 'Synthetic report', reportType: 'Table', reportSql: 'select 1' });
    component.reportParametersData = [{ ...parameter }];
    component.submit();
    component.submit();
    const save = editing ? api.updateReport : api.createReport;
    expect(save.calls.count()).toBe(1);
    const body = save.calls.mostRecent().args[editing ? 1 : 0];
    expect(body.reportParameters[0].parameterName).toBeUndefined();
    expect(component.reportParametersData[0].parameterName).toBe('Office');
    response.error({ status: 400 });
    expect(component.reportParametersData[0].parameterName).toBe('Office');
    expect(router.navigate).not.toHaveBeenCalled();
    expect(component.saving).toBe(false);
    expect(component.saveError).toBeTruthy();
  });

  it('retains a pending command as an approval outcome rather than navigating to an absent resource', () => {
    component.reportForm.patchValue({ reportName: 'Synthetic report', reportType: 'Table', reportSql: 'select 1' });
    component.submit();
    response.next({ commandId: 123 });
    response.complete();
    expect(component.pendingCommandId).toBe(123);
    expect(router.navigate).not.toHaveBeenCalled();
    component.submit();
    expect((editing ? api.updateReport : api.createReport).calls.count()).toBe(1);
  });

  it('navigates only after a confirmed save', () => {
    component.reportForm.patchValue({ reportName: 'Synthetic report', reportType: 'Table', reportSql: 'select 1' });
    component.submit();
    response.next({ resourceId: 91 });
    response.complete();
    expect(router.navigate).toHaveBeenCalled();
  });

  if (editing) {
    it('only sends the editable visibility field for a core report', () => {
      component.reportData.coreReport = true;
      component.createReportForm();
      component.reportForm.patchValue({ useReport: false });
      component.submit();
      expect(api.updateReport.calls.mostRecent().args).toEqual([91, { useReport: false }]);
      expect(report.reportParameters[0].parameterName).toBe('Office');
    });
  }
}
