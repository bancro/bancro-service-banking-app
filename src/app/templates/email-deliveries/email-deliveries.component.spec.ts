import { of, Subject, throwError } from 'rxjs';
import { TestBed } from '@angular/core/testing';
import { HttpClient } from '@angular/common/http';
import { RouterTestingModule } from '@angular/router/testing';
import { NoopAnimationsModule } from '@angular/platform-browser/animations';
import { AuthenticationService } from 'app/core/authentication/authentication.service';
import { SettingsService } from 'app/settings/settings.service';
import { TemplatesModule } from '../templates.module';
import { EmailDeliveriesComponent } from './email-deliveries.component';

describe('Email delivery controls', () => {
  let component: EmailDeliveriesComponent;
  let http: any;
  let permissions: string[];
  let reply: Subject<any>;
  let close: any;
  const failed = { id: 12, status: { id: 400 }, emailSubject: 'Loan update' };
  beforeEach(() => {
    permissions = ['READ_EMAIL', 'UPDATE_EMAIL'];
    reply = new Subject();
    http = {
      get: jasmine.createSpy().and.returnValue(of({ pageItems: [failed], totalFilteredRecords: 32 })),
      put: jasmine.createSpy().and.returnValue(reply),
    };
    close = jasmine.createSpy();
    component = new EmailDeliveriesComponent(
      http,
      { getCredentials: () => ({ permissions }) } as any,
      { open: () => ({ close }) } as any,
    );
  });
  afterEach(() => component.ngOnDestroy());
  it('uses backend offsets and resets paging on status changes', () => {
    component.ngOnInit();
    component.page(1);
    expect(http.get.calls.mostRecent().args[1].params.get('offset')).toBe('10');
    component.status = '400';
    component.load(true);
    expect(component.offset).toBe(0);
    expect(http.get.calls.mostRecent().args[1].params.get('status')).toBe('400');
  });
  it('does not request data without read permission', () => {
    permissions = [];
    component.ngOnInit();
    expect(http.get).not.toHaveBeenCalled();
    expect(component.error).toContain('permission');
  });
  it('cancel never queues a message', () => {
    component.requestRetry(failed);
    component.closeRetry();
    expect(close).toHaveBeenCalled();
    expect(http.put).not.toHaveBeenCalled();
  });
  it('guards retries against missing permission, wrong status and double submission', () => {
    component.requestRetry({ id: 1, status: { id: 200 } });
    component.retry();
    expect(http.put).not.toHaveBeenCalled();
    permissions = ['READ_EMAIL'];
    component.requestRetry(failed);
    component.retry();
    expect(http.put).not.toHaveBeenCalled();
    permissions.push('UPDATE_EMAIL');
    component.requestRetry(failed);
    component.retry();
    component.retry();
    expect(http.put).toHaveBeenCalledTimes(1);
    expect(http.put.calls.mostRecent().args.slice(0, 2)).toEqual(['/email/12', { retry: true }]);
    reply.next({ resourceId: 12 });
    expect(component.notice).toContain('queued again');
    expect(component.notice).not.toContain('delivered');
  });
  it('clears stale rows after a failed load and keeps retry failure visible', () => {
    component.ngOnInit();
    http.get.and.returnValue(throwError({ status: 500 }));
    component.load();
    expect(component.rows).toEqual([]);
    expect(component.total).toBe(0);
    component.requestRetry(failed);
    component.retry();
    reply.error({ status: 400 });
    expect(component.pending).toBe(false);
    expect(component.error).toContain('not confirmed');
  });
  it('distinguishes SMTP acceptance from delivered status', () => {
    expect(component.label({ status: { id: 200 } })).toBe('Sent to SMTP');
    expect(component.label({ status: { id: 300 } })).toBe('Delivered');
  });
  it('pages scoped events and closes without a retry or stale request', () => {
    component.openTimeline(failed);
    expect(http.get.calls.mostRecent().args[0]).toBe('/email/12/deliveryTimeline');
    component.timelinePage(1);
    expect(http.get.calls.mostRecent().args[1].params.get('offset')).toBe('10');
    const pending = new Subject();
    http.get.and.returnValue(pending);
    component.loadTimeline();
    component.closeTimeline();
    expect(pending.observers.length).toBe(0);
    expect(component.timelineRows).toEqual([]);
    expect(http.put).not.toHaveBeenCalled();
  });
  it('guards event access and clears stale events after errors', () => {
    permissions = [];
    component.openTimeline(failed);
    expect(http.get).not.toHaveBeenCalled();
    permissions = ['READ_EMAIL'];
    component.openTimeline(failed);
    http.get.and.returnValue(throwError({ status: 403 }));
    component.loadTimeline();
    expect(component.timelineRows).toEqual([]);
    expect(component.timelineTotal).toBe(0);
    expect(component.timelineLoading).toBe(false);
    expect(component.timelineError).toContain('could not be loaded');
    expect(component.eventLabel('SMTP_ACCEPTED')).toBe('Accepted by SMTP');
  });
  it('renders real module rows and dates without missing pipes', async () => {
    http.get.and.returnValue(of({ pageItems: [{ ...failed, sentDate: [2026, 12, 6] }], totalFilteredRecords: 1 }));
    await TestBed.configureTestingModule({
      imports: [TemplatesModule, RouterTestingModule, NoopAnimationsModule],
      providers: [
        { provide: HttpClient, useValue: http },
        { provide: AuthenticationService, useValue: { getCredentials: () => ({ permissions }) } },
        { provide: SettingsService, useValue: { dateFormat: 'dd MMMM yyyy' } },
      ],
    }).compileComponents();
    const fixture = TestBed.createComponent(EmailDeliveriesComponent);
    fixture.detectChanges();
    expect(fixture.nativeElement.querySelector('tbody').textContent).toContain('Loan update');
    expect(fixture.nativeElement.querySelector('tbody').textContent).toContain('06 December 2026');
    fixture.destroy();
  });
});
