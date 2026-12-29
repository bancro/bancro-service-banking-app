import { TestBed } from '@angular/core/testing';
import { HttpClientTestingModule, HttpTestingController } from '@angular/common/http/testing';
import { Router } from '@angular/router';
import { NotificationNavigationService } from './notification-navigation.service';
describe('Account notification navigation', () => {
  let service: NotificationNavigationService;
  let http: HttpTestingController;
  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [HttpClientTestingModule],
      providers: [{ provide: Router, useValue: { navigate: () => Promise.resolve(true) } }],
    });
    service = TestBed.inject(NotificationNavigationService);
    http = TestBed.inject(HttpTestingController);
  });
  afterEach(() => http.verify());
  it('resolves the owning customer before constructing a savings account destination', () => {
    let result: any;
    service.resolve({ objectType: 'savingsAccount', objectId: 455 }).subscribe((value) => (result = value));
    http.expectOne('/savingsaccounts/455').flush({ clientId: 570 });
    expect(result).toEqual(['/clients', 570, 'savings-accounts', 455]);
  });
  it('preserves group ownership and does not invent a customer id', () => {
    let result: any;
    service.resolve({ objectType: 'loan', objectId: 5 }).subscribe((value) => (result = value));
    http.expectOne('/loans/5').flush({ groupId: 8 });
    expect(result).toEqual(['/groups', 8, 'loans-accounts', 5]);
  });
  it('reports denied access rather than navigating to a misleading route', () => {
    const failed = jasmine.createSpy();
    service.open({ objectType: 'savingsAccount', objectId: 455 }, failed);
    http.expectOne('/savingsaccounts/455').flush({}, { status: 403, statusText: 'Forbidden' });
    expect(failed).toHaveBeenCalledTimes(1);
  });
});
