import { ComponentFixture, TestBed, waitForAsync } from '@angular/core/testing';
import { ActivatedRoute } from '@angular/router';
import { of } from 'rxjs';
import { ReportsModule } from '../reports.module';
import { ReportsService } from '../reports.service';
import { SettingsService } from '../../settings/settings.service';
import { RunReportComponent } from './run-report.component';
import { UntypedFormGroup } from '@angular/forms';

describe('Native report parameters', () => {
  let fixture: ComponentFixture<RunReportComponent>;
  beforeEach(waitForAsync(() => {
    const configurations = {
      globalConfiguration: [{ name: 'report-export-s3-folder-name', enabled: true, stringValue: 'reports' }],
    };
    const reports = [{ reportName: 'Client Listing', reportType: 'Bancro', id: 1 }];
    const reportParameters: any[] = [
      {
        name: 'Office',
        inputName: 'R_office',
        label: 'Office',
        displayType: 'select',
        defaultVal: '0',
        selectOptions: [],
      },
      { name: 'From', inputName: 'R_from', label: 'From date', displayType: 'date' },
    ];
    TestBed.configureTestingModule({
      imports: [ReportsModule],
      providers: [
        {
          provide: ActivatedRoute,
          useValue: {
            snapshot: { params: { name: 'Client Listing' }, data: { reports } },
            queryParams: of({}),
            data: of({ reportParameters, configurations }),
          },
        },
        {
          provide: SettingsService,
          useValue: { maxAllowedDate: new Date(2026, 11, 31), dateFormat: 'dd MMMM yyyy', language: { code: 'en' } },
        },
        {
          provide: ReportsService,
          useValue: {
            getSelectOptions: () => of([{ id: 0, name: 'All accessible offices' }]),
            getRunReportData: () => of({}),
            getPagedReportData: () => of({ data: [], columnHeaders: [], totalFilteredRecords: 0 }),
          },
        },
      ],
    }).compileComponents();
  }));
  beforeEach(() => {
    fixture = TestBed.createComponent(RunReportComponent);
    fixture.detectChanges();
  });
  it('retains required date validation and object-valued native selections including zero IDs', async () => {
    await fixture.whenStable();
    expect(fixture.nativeElement.querySelector('#runreport').disabled).toBe(true);
    expect(fixture.nativeElement.querySelector('mat-select, mat-form-field')).toBeNull();
    const date: HTMLInputElement = fixture.nativeElement.querySelector('input[type="date"]');
    date.value = '2026-12-01';
    date.dispatchEvent(new Event('input'));
    fixture.detectChanges();
    expect(fixture.componentInstance.reportForm.get('From').value instanceof Date).toBe(true);
    expect(fixture.nativeElement.querySelector('#runreport').disabled).toBe(false);
    fixture.nativeElement.querySelector('form').dispatchEvent(new Event('submit', { cancelable: true }));
    fixture.detectChanges();
    expect(fixture.componentInstance.dataObject.formData).toEqual({
      R_office: 0,
      R_from: '2026-12-01',
      locale: 'en',
      dateFormat: 'yyyy-MM-dd',
    });
    expect(fixture.nativeElement.querySelector('mifosx-bancro-report-table')).toBeTruthy();
  });
  it('rejects dates outside the existing allowed range', () => {
    const date: HTMLInputElement = fixture.nativeElement.querySelector('input[type="date"]');
    date.value = '2027-01-01';
    date.dispatchEvent(new Event('input'));
    date.dispatchEvent(new Event('blur'));
    fixture.detectChanges();
    expect(fixture.componentInstance.reportForm.invalid).toBe(true);
    expect(fixture.nativeElement.textContent).toContain('Choose a date within the allowed range.');
  });

  ['Table', 'SMS'].forEach((type) => {
    it(`uses backend paging and full-result export controls for ${type} previews without changing their type`, () => {
      const service = TestBed.inject(ReportsService);
      const paged = spyOn(service, 'getPagedReportData').and.callThrough();
      const component = fixture.componentInstance;
      component.report.type = type;
      component.reportForm.get('From').setValue(new Date(2026, 11, 1));
      component.run();
      fixture.detectChanges();
      expect(paged).toHaveBeenCalled();
      expect(component.dataObject.report.type).toBe(type);
      expect(fixture.nativeElement.querySelector('mifosx-bancro-report-table')).toBeTruthy();
      expect(fixture.nativeElement.querySelector('mifosx-table-and-sms')).toBeNull();
      expect(fixture.nativeElement.textContent).toContain('Export CSV');
      expect(fixture.nativeElement.textContent).toContain('Export PDF');
    });
  });
  it('preserves the optional repository export checkbox and its request flag', () => {
    fixture.componentInstance.reportForm.get('From').setValue(new Date(2026, 11, 1));
    const checkbox: HTMLInputElement = fixture.nativeElement.querySelector('input[type="checkbox"]');
    expect(checkbox.checked).toBe(false);
    checkbox.click();
    fixture.detectChanges();
    fixture.nativeElement.querySelector('form').dispatchEvent(new Event('submit', { cancelable: true }));
    fixture.detectChanges();
    expect(fixture.componentInstance.dataObject.formData.exportS3).toBe(true);
    expect(fixture.nativeElement.textContent).toContain('Export requested');
  });

  it('keeps loan age optional, sends an unbounded default and rejects an inverted range', () => {
    const component = fixture.componentInstance;
    component.report.name = 'Active Loan Clients';
    component.reportForm = new UntypedFormGroup({});
    component.paramData = [
      { name: 'minimum', variable: 'cycleX', inputName: 'R_cycleX', displayType: 'text', formatType: 'number' },
      { name: 'maximum', variable: 'cycleY', inputName: 'R_cycleY', displayType: 'text', formatType: 'number' },
    ] as any;
    component.createRunReportForm();
    fixture.detectChanges();
    expect(component.reportForm.valid).toBe(true);
    expect(component.formatUserResponse(component.reportForm.value)).toEqual({ R_cycleX: 0, R_cycleY: -1 });
    expect(fixture.nativeElement.querySelector('#report-minimum')).toBeNull();
    const toggle = Array.from(fixture.nativeElement.querySelectorAll('button')).find((button: HTMLButtonElement) =>
      button.textContent.includes('Filter by loan age'),
    ) as HTMLButtonElement;
    toggle.click();
    fixture.detectChanges();
    expect(fixture.nativeElement.querySelector('#report-minimum').required).toBe(false);
    component.reportForm.patchValue({ minimum: 30, maximum: 10 });
    expect(component.reportForm.hasError('loanAgeRange')).toBe(true);
    component.reportForm.patchValue({ maximum: 60 });
    expect(component.reportForm.valid).toBe(true);
    component.reportForm.patchValue({ minimum: -2 });
    expect(component.reportForm.invalid).toBe(true);
    component.reportForm.patchValue({ minimum: 1.5 });
    expect(component.reportForm.invalid).toBe(true);
  });

  it('chooses All when the catalog allows it but its configured default is unavailable', () => {
    const component = fixture.componentInstance;
    const param = component.paramData[0];
    param.selectAll = 'Y';
    param.defaultVal = '999';
    component.fetchSelectOptions(param, param.name);
    expect(component.reportForm.get(param.name).value).toEqual({ id: '-1', name: 'All' });
  });

  it('searches GL report options and submits the selected option ID rather than its display label', async () => {
    const component = fixture.componentInstance;
    const param = component.paramData[0];
    param.label = 'GL account';
    param.selectOptions = [
      { id: 42, name: '00420 · Synthetic ledger' },
      { id: 43, name: '00421 · Other ledger' },
    ];
    component.reportForm.get(param.name).setValue('');
    fixture.detectChanges();
    await fixture.whenStable();
    const input: HTMLInputElement = fixture.nativeElement.querySelector('mifosx-account-select input');
    input.focus();
    input.dispatchEvent(new Event('focus'));
    input.value = '00420';
    input.dispatchEvent(new Event('input'));
    fixture.detectChanges();
    input.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowDown' }));
    input.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter' }));
    fixture.detectChanges();
    expect(component.reportForm.get(param.name).value).toBe(param.selectOptions[0]);
    expect(component.formatUserResponse({ Office: param.selectOptions[0] })).toEqual({ R_office: 42 });
    expect(component.isAccountFilter({ label: 'Account type', name: 'type' } as any)).toBe(false);
  });
});
