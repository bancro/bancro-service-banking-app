import { ComponentFixture, TestBed, fakeAsync, tick } from '@angular/core/testing';
import { of, Subject, throwError } from 'rxjs';
import { NotificationsTrayComponent } from './notifications-tray.component';
import { NotificationsService } from '../../notifications/notifications.service';

describe('NotificationsTrayComponent native shared tray', () => {
  let fixture: ComponentFixture<NotificationsTrayComponent>;
  let service: any;
  const unread = { id: 1, content: 'Customer updated', objectType: 'client', objectId: 42, createdAt: '2026-12-04' };
  beforeEach(async () => {
    service = {
      getNotifications: jasmine
        .createSpy('getNotifications')
        .and.callFake((read: boolean) => of({ pageItems: read ? [] : [unread] })),
      updateNotifications: jasmine.createSpy('updateNotifications').and.returnValue(of({})),
    };
    await TestBed.configureTestingModule({
      declarations: [NotificationsTrayComponent],
      providers: [{ provide: NotificationsService, useValue: service }],
    }).compileComponents();
    fixture = TestBed.createComponent(NotificationsTrayComponent);
    fixture.detectChanges();
  });
  it('renders unread count, content and the existing record destination', () => {
    fixture.nativeElement.querySelector('.notification-trigger').click();
    fixture.detectChanges();
    expect(fixture.nativeElement.querySelector('.notification-trigger').getAttribute('aria-label')).toContain(
      '1 unread',
    );
    expect(fixture.nativeElement.querySelector('.notification-panel a').getAttribute('href')).toContain('/clients/42');
    expect(fixture.nativeElement.querySelector('.notification-panel').textContent).toContain('Customer updated');
  });
  it('polls by replacing the server snapshot instead of duplicating unread entries', fakeAsync(() => {
    fixture.destroy();
    service.getNotifications.calls.reset();
    fixture = TestBed.createComponent(NotificationsTrayComponent);
    fixture.detectChanges();
    tick(60000);
    fixture.detectChanges();
    expect(fixture.componentInstance.unreadNotifications.length).toBe(1);
    fixture.destroy();
    tick(60000);
    expect(service.getNotifications).toHaveBeenCalledTimes(4);
  }));
  it('acknowledges read items only after successful server response', () => {
    const result = new Subject();
    service.updateNotifications.and.returnValue(result);
    fixture.componentInstance.toggleTray();
    fixture.componentInstance.closeTray();
    expect(fixture.componentInstance.unreadNotifications.length).toBe(1);
    result.next({});
    result.complete();
    expect(fixture.componentInstance.unreadNotifications.length).toBe(0);
    expect(fixture.componentInstance.displayedReadNotifications.length).toBe(1);
  });
  it('preserves unread items when acknowledgement fails', () => {
    service.updateNotifications.and.returnValue(throwError(new Error('Unavailable')));
    fixture.componentInstance.toggleTray();
    fixture.componentInstance.closeTray();
    fixture.componentInstance.toggleTray();
    fixture.detectChanges();
    expect(fixture.componentInstance.unreadNotifications.length).toBe(1);
    expect(fixture.nativeElement.textContent).toContain('They remain unread');
  });
  it('distinguishes failed loading from an empty list and supports retry', () => {
    service.getNotifications.and.returnValue(throwError(new Error('Unavailable')));
    fixture.componentInstance.refresh();
    fixture.componentInstance.toggleTray();
    fixture.detectChanges();
    expect(fixture.nativeElement.textContent).toContain('Notifications are unavailable');
    expect(fixture.nativeElement.textContent).not.toContain('all caught up');
    service.getNotifications.and.returnValue(of({ pageItems: [] }));
    fixture.nativeElement.querySelector('.notification-state button').click();
    fixture.detectChanges();
    expect(fixture.nativeElement.textContent).toContain('all caught up');
  });
  it('restores keyboard focus when Escape closes the panel', () => {
    const trigger = fixture.nativeElement.querySelector('.notification-trigger');
    trigger.click();
    fixture.detectChanges();
    fixture.nativeElement
      .querySelector('.bancro-notifications')
      .dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
    fixture.detectChanges();
    expect(fixture.nativeElement.querySelector('.notification-panel')).toBeNull();
    expect(document.activeElement).toBe(trigger);
  });
});
