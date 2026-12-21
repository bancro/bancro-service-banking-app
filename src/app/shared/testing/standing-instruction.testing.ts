import { TestBed } from '@angular/core/testing';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { By } from '@angular/platform-browser';
import { MatDialog } from '@angular/material/dialog';
import { of, Subject } from 'rxjs';
import { SharedModule } from 'app/shared/shared.module';
import { AuthenticationService } from 'app/core/authentication/authentication.service';
import { AccountTransfersService } from 'app/account-transfers/account-transfers.service';
import { SettingsService } from 'app/settings/settings.service';

export function standingInstructionTests(componentType: any, serviceType: any, resolverKey: string, route: string[]) {
  let fixture: any;
  let component: any;
  let listing: any;
  let transfers: any;
  let dialog: any;
  let deletion: Subject<any>;
  const row = {
    id: 27,
    fromClient: { id: 1135, displayName: 'Synthetic client' },
    toClient: { id: 1136, displayName: 'Synthetic beneficiary' },
    fromAccount: { accountNo: 'QA-01' },
    toAccount: { accountNo: 'QA-02' },
    fromAccountType: { value: 'Savings' },
    toAccountType: { value: 'Loan' },
    instructionType: { value: 'Fixed' },
    amount: 10,
    validFrom: [2026, 12, 3],
    validTill: [2027, 12, 3],
    status: { value: 'Active' },
  };

  beforeEach(async () => {
    deletion = new Subject();
    listing = {
      getStandingInstructions: jasmine.createSpy('getStandingInstructions').and.returnValue(of({ pageItems: [row] })),
    };
    transfers = { deleteStandingInstrucions: jasmine.createSpy('deleteStandingInstrucions').and.returnValue(deletion) };
    dialog = { open: jasmine.createSpy('open').and.returnValue({ afterClosed: () => of(undefined) }) };
    await TestBed.configureTestingModule({
      imports: [SharedModule],
      declarations: [componentType],
      providers: [
        {
          provide: ActivatedRoute,
          useValue: {
            parent: { data: of({ [resolverKey]: { id: 63, clientId: 1135, clientName: 'Synthetic client' } }) },
            snapshot: { params: {} },
          },
        },
        { provide: serviceType, useValue: listing },
        { provide: AccountTransfersService, useValue: transfers },
        { provide: MatDialog, useValue: dialog },
        { provide: SettingsService, useValue: { language: { code: 'en' }, dateFormat: 'dd MMMM yyyy', decimals: 2 } },
        { provide: AuthenticationService, useValue: { getCredentials: () => ({ permissions: ['ALL_FUNCTIONS'] }) } },
      ],
    }).compileComponents();
    fixture = TestBed.createComponent(componentType);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('renders the account-scoped instructions and real edit/view navigation', () => {
    expect(listing.getStandingInstructions).toHaveBeenCalledWith(1135, 'Synthetic client', 63, 'en', 'dd MMMM yyyy');
    expect(fixture.nativeElement.textContent).toContain('QA-01');
    const createUrlTree = spyOn(TestBed.inject(Router), 'createUrlTree').and.callThrough();
    fixture.debugElement.queryAll(By.directive(RouterLink)).forEach((el: any) => {
      // Read the public URL getter to verify the commands passed to Angular's router.
      expect(el.injector.get(RouterLink).urlTree).not.toBeNull();
    });
    const commands = createUrlTree.calls.allArgs().map((args) => args[0]);
    expect(commands).toContain(['../', ...route, 27, 'edit']);
    expect(commands).toContain(['../', ...route, 27, 'view']);
    expect(fixture.nativeElement.querySelectorAll('i.fa').length).toBe(0);
  });

  it('dismisses confirmation without deleting or reloading', () => {
    component.deleteStandingInstruction(27);
    expect(transfers.deleteStandingInstrucions).not.toHaveBeenCalled();
    expect(listing.getStandingInstructions.calls.count()).toBe(1);
  });

  it('labels due-based transfers and missing end dates without broken separators', () => {
    component.dataSource.data = [{ ...row, instructionType: { value: 'Dues' }, amount: null, validTill: null }];
    fixture.detectChanges();
    const text = fixture.nativeElement.textContent;
    expect(text).toContain('Amount due');
    expect(text).toContain('No end date');
    expect(text).not.toContain('Dues/');
  });

  it('provides an explicit empty state', () => {
    component.dataSource.data = [];
    fixture.detectChanges();
    expect(fixture.nativeElement.textContent).toContain('No standing instructions');
  });

  it('prevents a duplicate delete and reloads only after confirmation from the service', () => {
    dialog.open.and.returnValue({ afterClosed: () => of({ delete: true }) });
    component.deleteStandingInstruction(27);
    component.deleteStandingInstruction(27);
    expect(transfers.deleteStandingInstrucions.calls.count()).toBe(1);
    expect(transfers.deleteStandingInstrucions).toHaveBeenCalledWith(27);
    expect(listing.getStandingInstructions.calls.count()).toBe(1);
    listing.getStandingInstructions.and.returnValue(of({ pageItems: [] }));
    deletion.next({ resourceId: 27 });
    deletion.complete();
    fixture.detectChanges();
    expect(listing.getStandingInstructions.calls.count()).toBe(2);
    expect(component.dataSource.data).toEqual([]);
    expect(component.deletingIds.size).toBe(0);
  });

  it('preserves displayed instructions and exposes an error after a denied delete', () => {
    dialog.open.and.returnValue({ afterClosed: () => of({ delete: true }) });
    component.deleteStandingInstruction(27);
    deletion.error({ status: 403 });
    fixture.detectChanges();
    expect(component.dataSource.data).toEqual([row]);
    expect(fixture.nativeElement.querySelector('[role="alert"]').textContent).toContain('could not be deleted');
    expect(component.deletingIds.size).toBe(0);
  });
}
