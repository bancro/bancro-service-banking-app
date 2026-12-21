import { ComponentFixture, TestBed, waitForAsync } from '@angular/core/testing';
import { MAT_DIALOG_DATA, MatDialogRef } from '@angular/material/dialog';
import { of, Subject, throwError } from 'rxjs';
import { SharedModule } from '../../../shared/shared.module';
import { SettingsService } from '../../../settings/settings.service';
import { ClientsService } from '../../clients.service';
import { ClientRecordsDialogComponent, ClientRecordsDialogData } from './client-records-dialog.component';

describe('Customer record dialogs', () => {
  let fixture: ComponentFixture<ClientRecordsDialogComponent>;
  let data: ClientRecordsDialogData;
  let service: any;
  beforeEach(waitForAsync(() => {
    data = {
      title: 'Closed loan accounts',
      clientId: '17',
      kind: 'loan',
      records: Array.from({ length: 12 }, (_, index) => ({
        id: index + 1,
        accountNo: 'LN-' + index,
        productName: 'Loan',
        originalLoan: 1000,
        loanBalance: 0,
        amountPaid: 1000,
        status: { code: 'loanStatusType.closed.obligations.met', value: 'Closed' },
        timeline: { closedOnDate: [2026, 12, 1] },
      })),
    };
    service = {
      getClientChargesPage: jasmine.createSpy().and.returnValue(
        of({
          pageItems: [{ id: 4, name: 'Fee', amount: 20, amountPaid: 5, amountWaived: 0, amountOutstanding: 15 }],
          totalFilteredRecords: 31,
        }),
      ),
    };
    TestBed.configureTestingModule({
      imports: [SharedModule],
      declarations: [ClientRecordsDialogComponent],
      providers: [
        { provide: MAT_DIALOG_DATA, useValue: data },
        { provide: MatDialogRef, useValue: { close: jasmine.createSpy() } },
        { provide: ClientsService, useValue: service },
        { provide: SettingsService, useValue: { dateFormat: 'dd MMMM yyyy', language: { code: 'en' }, decimals: '2' } },
      ],
      errorOnUnknownElements: true,
      errorOnUnknownProperties: true,
    }).compileComponents();
  }));
  function render() {
    fixture = TestBed.createComponent(ClientRecordsDialogComponent);
    fixture.detectChanges();
  }
  it('pages complete account associations and preserves zeros and account links', () => {
    render();
    expect(fixture.nativeElement.querySelectorAll('tbody tr').length).toBe(10);
    expect(fixture.nativeElement.querySelector('tbody').textContent).toContain('0.00');
    expect(fixture.componentInstance.recordLink(data.records[0])).toEqual([
      '/clients',
      '17',
      'loans-accounts',
      1,
      'general',
    ]);
    fixture.nativeElement.querySelector('.mat-paginator-navigation-next').click();
    fixture.detectChanges();
    expect(fixture.nativeElement.querySelectorAll('tbody tr').length).toBe(2);
    expect(service.getClientChargesPage).not.toHaveBeenCalled();
  });
  it('requests backend charge pages with offsets and the authoritative total', () => {
    data.kind = 'charges';
    render();
    expect(service.getClientChargesPage).toHaveBeenCalledWith('17', 0, 10);
    expect(fixture.componentInstance.total).toBe(31);
    fixture.nativeElement.querySelector('.mat-paginator-navigation-next').click();
    expect(service.getClientChargesPage).toHaveBeenCalledWith('17', 10, 10);
  });
  it('shows empty records separately from request errors and supports retry', () => {
    data.kind = 'charges';
    service.getClientChargesPage.and.returnValue(throwError({ status: 500 }));
    render();
    expect(fixture.nativeElement.querySelector('[role=alert]').textContent).toContain('Unable to load');
    expect(fixture.nativeElement.textContent).not.toContain('No charges found');
    service.getClientChargesPage.and.returnValue(of({ pageItems: [], totalFilteredRecords: 0 }));
    fixture.nativeElement.querySelector('[role=alert] button').click();
    fixture.detectChanges();
    expect(fixture.nativeElement.textContent).toContain('No charges found');
  });
  it('cancels an outstanding charges request when the dialog is closed', () => {
    const pending = new Subject<any>();
    data.kind = 'charges';
    service.getClientChargesPage.and.returnValue(pending);
    render();
    expect(pending.observers.length).toBe(1);
    fixture.destroy();
    expect(pending.observers.length).toBe(0);
  });
  it('keeps each account type routed to the correct existing account screen', () => {
    render();
    const routes: Record<string, string> = {
      savings: 'savings-accounts',
      fixed: 'fixed-deposits-accounts',
      recurring: 'recurringdeposits',
      shares: 'shares-accounts',
      charges: 'charges',
    };
    for (const kind of Object.keys(routes)) {
      data.kind = kind as ClientRecordsDialogData['kind'];
      expect(fixture.componentInstance.recordLink({ id: 8 })[2]).toBe(routes[kind]);
    }
  });
  it('opens a closed fixed deposit at its configured account tab', () => {
    data.kind = 'fixed';
    render();
    expect(fixture.componentInstance.recordLink({ id: 8 })).toEqual([
      '/clients',
      '17',
      'fixed-deposits-accounts',
      8,
      'interest-rate-chart',
    ]);
    const link: HTMLAnchorElement = fixture.nativeElement.querySelector('tbody a');
    expect(link.getAttribute('href')).toContain('/fixed-deposits-accounts/1/interest-rate-chart');
  });
});
