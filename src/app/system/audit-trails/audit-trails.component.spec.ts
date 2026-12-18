import { CommonModule } from '@angular/common';
import { NO_ERRORS_SCHEMA } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ReactiveFormsModule } from '@angular/forms';
import { ActivatedRoute } from '@angular/router';
import { RouterTestingModule } from '@angular/router/testing';
import { of, Subject, throwError } from 'rxjs';
import { Dates } from 'app/core/utils/dates';
import { SettingsService } from 'app/settings/settings.service';
import { SystemService } from '../system.service';
import { AuditTrailsComponent } from './audit-trails.component';

describe('Native audit history', () => {
  let fixture: ComponentFixture<AuditTrailsComponent>;
  let component: AuditTrailsComponent;
  let service: any;
  const row = {
    id: 7,
    resourceId: 3,
    maker: 'synthetic',
    actionName: 'UPDATE',
    entityName: 'CONFIGURATION',
    processingResult: 'Processed',
  };
  beforeEach(async () => {
    service = {
      getAuditTrails: jasmine.createSpy().and.returnValue(of({ pageItems: [row], totalFilteredRecords: 1 })),
    };
    await TestBed.configureTestingModule({
      imports: [CommonModule, ReactiveFormsModule, RouterTestingModule],
      declarations: [AuditTrailsComponent],
      schemas: [NO_ERRORS_SCHEMA],
      providers: [
        { provide: SystemService, useValue: service },
        { provide: SettingsService, useValue: { language: { code: 'en' }, dateFormat: 'dd MMM yyyy' } },
        { provide: Dates, useValue: { formatDate: () => '06 Dec 2026', parseDate: (value: any) => value } },
        {
          provide: ActivatedRoute,
          useValue: {
            data: of({
              auditTrailSearchTemplate: {
                appUsers: [{ id: 4, username: 'reviewer' }],
                actionNames: ['UPDATE'],
                entityNames: ['CONFIGURATION'],
                statuses: [{ id: 1, processingResult: 'Processed' }],
              },
            }),
          },
        },
      ],
    }).compileComponents();
    fixture = TestBed.createComponent(AuditTrailsComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });
  it('renders native filters and real resolved status labels with a paged first request', () => {
    expect(fixture.nativeElement.querySelector('h1').textContent).toContain('Audit trails');
    expect(fixture.nativeElement.querySelectorAll('mat-form-field').length).toBe(0);
    expect(fixture.nativeElement.querySelector('#audit-status').textContent).toContain('Processed');
    expect(fixture.nativeElement.querySelector('a[aria-label="View audit 7"]')).toBeTruthy();
    expect(service.getAuditTrails.calls.mostRecent().args.slice(1)).toEqual(['id', 'desc', 0, 10]);
  });
  it('sends selected maker/checker IDs, not UI objects, and resets paging', () => {
    component.pageIndex = 5;
    component.form.patchValue({ makerId: '4', checkerId: '4', entityName: 'CONFIGURATION' });
    component.applyFilters();
    expect(component.filters).toContain({ type: 'makerId', value: '4' });
    expect(component.filters).toContain({ type: 'checkerId', value: '4' });
    expect(component.pageIndex).toBe(0);
    component.resetFilters();
    expect(component.filters.find((item) => item.type === 'checkerId').value).toBe('');
  });
  it('rejects reversed dates and invalid IDs before requesting data', () => {
    service.getAuditTrails.calls.reset();
    component.form.patchValue({ makerDateTimeFrom: '2026-12-06', makerDateTimeTo: '2026-12-01' });
    component.applyFilters();
    expect(component.form.hasError('dateOrder')).toBe(true);
    component.form.patchValue({ makerDateTimeTo: '2026-12-07', resourceId: '-2' });
    component.applyFilters();
    expect(service.getAuditTrails).not.toHaveBeenCalled();
  });
  it('uses backend page offsets and resets the page when sorting', () => {
    component.changePage({ pageIndex: 2, pageSize: 25 });
    expect(service.getAuditTrails.calls.mostRecent().args.slice(3)).toEqual([50, 25]);
    component.sort('maker');
    expect(service.getAuditTrails.calls.mostRecent().args.slice(1)).toEqual(['maker', 'asc', 0, 25]);
  });
  it('cancels stale requests so an old result cannot replace current rows', () => {
    const old = new Subject<any>();
    const latest = new Subject<any>();
    service.getAuditTrails.and.returnValues(old, latest);
    component.load();
    component.load();
    latest.next({ pageItems: [{ id: 9 }], totalFilteredRecords: 1 });
    latest.complete();
    old.next({ pageItems: [{ id: 8 }], totalFilteredRecords: 1 });
    expect(component.rows).toEqual([{ id: 9 }]);
    expect(component.loading).toBe(false);
  });
  it('clears stale rows after failure and permits retry with the same filters', () => {
    service.getAuditTrails.and.returnValue(throwError(() => new Error('offline')));
    component.load();
    expect(component.rows).toEqual([]);
    expect(component.error).toContain('could not be loaded');
    service.getAuditTrails.and.returnValue(of({ pageItems: [row], totalFilteredRecords: 1 }));
    component.load();
    expect(component.error).toBe('');
    expect(component.rows).toEqual([row]);
  });
  it('exports every result with a fixed filter snapshot and escaped CSV cells', async () => {
    const first = Array.from({ length: 100 }, (_, i) => ({
      ...row,
      id: i + 1,
      maker: i === 0 ? '=formula' : 'synthetic',
    }));
    service.getAuditTrails.and.returnValues(
      of({ pageItems: first, totalFilteredRecords: 101 }),
      of({ pageItems: [{ ...row, id: 101 }], totalFilteredRecords: 101 }),
    );
    let exported: Blob;
    spyOn(URL, 'createObjectURL').and.callFake((blob) => {
      exported = blob as Blob;
      return 'blob:local-test';
    });
    spyOn(URL, 'revokeObjectURL');
    spyOn(HTMLAnchorElement.prototype, 'click');
    component.downloadCSV();
    const csv = await exported.text();
    expect(csv.trim().split('\r\n').length).toBe(102);
    expect(csv).toContain('\'=formula');
    expect(csv).toContain('"101"');
    expect(service.getAuditTrails.calls.mostRecent().args.slice(3)).toEqual([100, 100]);
  });
  it('never downloads a partial export when a later page fails or is missing', () => {
    const first = Array.from({ length: 100 }, (_, i) => ({ id: i + 1 }));
    const create = spyOn(URL, 'createObjectURL');
    service.getAuditTrails.and.returnValues(
      of({ pageItems: first, totalFilteredRecords: 101 }),
      of({ pageItems: [], totalFilteredRecords: 101 }),
    );
    component.downloadCSV();
    expect(create).not.toHaveBeenCalled();
    expect(component.exportError).toContain('Unable');
    service.getAuditTrails.and.returnValue(throwError(() => new Error('offline')));
    component.downloadCSV();
    expect(create).not.toHaveBeenCalled();
    expect(component.exporting).toBe(false);
  });
  it('cancels pending table and export requests on navigation', () => {
    const pending = new Subject<any>();
    service.getAuditTrails.and.returnValue(pending);
    component.load();
    component.downloadCSV();
    const create = spyOn(URL, 'createObjectURL');
    fixture.destroy();
    pending.next({ pageItems: [row], totalFilteredRecords: 1 });
    expect(create).not.toHaveBeenCalled();
    expect(component.rows).toEqual([]);
  });
});
