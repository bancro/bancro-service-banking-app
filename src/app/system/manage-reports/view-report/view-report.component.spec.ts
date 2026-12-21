import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ActivatedRoute, Router } from '@angular/router';
import { MatDialog } from '@angular/material/dialog';
import { of } from 'rxjs';
import { SharedModule } from 'app/shared/shared.module';
import { AuthenticationService } from 'app/core/authentication/authentication.service';
import { SystemService } from 'app/system/system.service';
import { ViewReportComponent } from './view-report.component';

describe('ViewReportComponent', () => {
  let fixture: ComponentFixture<ViewReportComponent>;
  let api: any;
  let dialog: any;
  beforeEach(async () => {
    api = { deleteReport: jasmine.createSpy('deleteReport').and.returnValue(of({ resourceId: 91 })) };
    dialog = { open: jasmine.createSpy('open').and.returnValue({ afterClosed: () => of(undefined) }) };
    await TestBed.configureTestingModule({
      imports: [SharedModule],
      declarations: [ViewReportComponent],
      providers: [
        {
          provide: ActivatedRoute,
          useValue: {
            data: of({
              report: {
                id: 91,
                reportName: '<script>test</script>',
                reportType: 'Table',
                reportCategory: 'Client',
                coreReport: false,
                useReport: true,
              },
            }),
            snapshot: { params: {} },
          },
        },
        { provide: AuthenticationService, useValue: { getCredentials: () => ({ permissions: ['ALL_FUNCTIONS'] }) } },
        { provide: SystemService, useValue: api },
        { provide: MatDialog, useValue: dialog },
      ],
    }).compileComponents();
    spyOn(TestBed.inject(Router), 'navigate').and.returnValue(Promise.resolve(true));
    fixture = TestBed.createComponent(ViewReportComponent);
    fixture.detectChanges();
  });

  it('renders the actual report and escapes its title', () => {
    expect(fixture.nativeElement.textContent).toContain('<script>test</script>');
    expect(fixture.nativeElement.querySelector('script')).toBeNull();
  });

  it('does not delete when the confirmation is dismissed', () => {
    fixture.componentInstance.delete();
    expect(api.deleteReport).not.toHaveBeenCalled();
  });

  it('deletes exactly the displayed report on explicit confirmation', () => {
    dialog.open.and.returnValue({ afterClosed: () => of({ delete: true }) });
    fixture.componentInstance.delete();
    expect(api.deleteReport).toHaveBeenCalledWith(91);
  });
});
