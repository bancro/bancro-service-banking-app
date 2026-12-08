import { SharedModule } from 'app/shared/shared.module';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ActivatedRoute, Router } from '@angular/router';
import { MatDialog } from '@angular/material/dialog';
import { of, Subject, throwError } from 'rxjs';
import { AuthenticationService } from 'app/core/authentication/authentication.service';
import { SettingsService } from 'app/settings/settings.service';
import { OrganizationService } from '../../organization.service';
import { ViewTellerComponent } from './view-teller.component';
describe('Teller detail native workspace', () => {
  let fixture: ComponentFixture<ViewTellerComponent>;
  let permissions: string[];
  let confirm: Subject<any>;
  let remove: jasmine.Spy;
  let navigate: jasmine.Spy;
  beforeEach(async () => {
    permissions = ['ALL_FUNCTIONS'];
    confirm = new Subject<any>();
    remove = jasmine.createSpy('deleteTeller').and.returnValue(new Subject<any>());
    await TestBed.configureTestingModule({
      imports: [SharedModule],
      declarations: [ViewTellerComponent],
      providers: [
        {
          provide: ActivatedRoute,
          useFactory: (router: Router) => ({
            ...router.routerState.root,
            data: of({
              teller: {
                id: 11,
                name: 'Local UI Teller QA',
                officeName: 'Head Office',
                startDate: [2026, 1, 1],
                status: 'ACTIVE',
              },
            }),
          }),
          deps: [Router],
        },
        { provide: AuthenticationService, useValue: { getCredentials: () => ({ permissions }) } },
        { provide: SettingsService, useValue: { language: { code: 'en' }, dateFormat: 'dd MMMM yyyy' } },
        { provide: OrganizationService, useValue: { deleteTeller: remove } },
        { provide: MatDialog, useValue: { open: () => ({ afterClosed: () => confirm }) } },
      ],
      errorOnUnknownElements: true,
      errorOnUnknownProperties: true,
    }).compileComponents();
    navigate = spyOn(TestBed.inject(Router), 'navigate');
    fixture = TestBed.createComponent(ViewTellerComponent);
    fixture.detectChanges();
  });
  it('renders details and cashier navigation without Material cards', () => {
    expect(fixture.nativeElement.textContent).toContain('Local UI Teller QA');
    expect(fixture.nativeElement.textContent).toContain('Manage cashiers');
    expect(fixture.nativeElement.querySelector('mat-card')).toBeNull();
  });
  it('dismisses deletion without errors or requests', () => {
    fixture.componentInstance.deleteTeller();
    confirm.next(undefined);
    confirm.complete();
    expect(remove).not.toHaveBeenCalled();
    expect(fixture.componentInstance.confirming).toBe(false);
  });
  it('rechecks permission after confirmation opens', () => {
    fixture.componentInstance.deleteTeller();
    permissions = ['READ_TELLER'];
    confirm.next({ delete: true });
    expect(remove).not.toHaveBeenCalled();
  });
  it('blocks duplicate deletion and navigates only after confirmed deletion', () => {
    remove.and.returnValue(of({ resourceId: 11 }));
    fixture.componentInstance.deleteTeller();
    confirm.next({ delete: true });
    confirm.complete();
    fixture.componentInstance.deleteTeller();
    expect(remove.calls.count()).toBe(1);
    expect(remove).toHaveBeenCalledWith('11');
    expect(navigate).toHaveBeenCalledWith(['/organization/tellers']);
  });
  it('keeps approval-pending deletion on the profile', () => {
    remove.and.returnValue(of({ commandId: 41 }));
    fixture.componentInstance.deleteTeller();
    confirm.next({ delete: true });
    confirm.complete();
    expect(fixture.componentInstance.notice).toContain('awaiting approval');
    expect(navigate).not.toHaveBeenCalled();
  });
  it('locks unknown deletion outcome without blind retry', () => {
    remove.and.returnValue(throwError({ status: 500 }));
    fixture.componentInstance.deleteTeller();
    confirm.next({ delete: true });
    confirm.complete();
    fixture.componentInstance.deleteTeller();
    expect(remove.calls.count()).toBe(1);
    expect(fixture.componentInstance.uncertain).toBe(true);
  });
  it('preserves a rejected profile and explains the failure', () => {
    remove.and.returnValue(throwError({ status: 403 }));
    fixture.componentInstance.deleteTeller();
    confirm.next({ delete: true });
    confirm.complete();
    fixture.detectChanges();
    expect(fixture.nativeElement.querySelector('[role=alert]')).not.toBeNull();
    expect(fixture.componentInstance.uncertain).toBe(false);
  });
});
