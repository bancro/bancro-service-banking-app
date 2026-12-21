import { ComponentFixture, TestBed, fakeAsync, tick } from '@angular/core/testing';
import { ActivatedRoute, Router } from '@angular/router';
import { of, Subject } from 'rxjs';
import { SharedModule } from 'app/shared/shared.module';
import { AuthenticationService } from 'app/core/authentication/authentication.service';
import { SettingsService } from 'app/settings/settings.service';
import { OrganizationService } from '../../organization.service';
import { CashOperationDirective } from './cash-operation.directive';

export function cashOperationTests(component: any, operation: 'allocateCash' | 'settleCash'): void {
  describe(operation + ' native workflow', () => {
    let fixture: ComponentFixture<CashOperationDirective>;
    let c: CashOperationDirective;
    let response: Subject<any>;
    let service: any;
    let permissions: string[];
    beforeEach(async () => {
      permissions = ['ALL_FUNCTIONS'];
      response = new Subject();
      service = { [operation]: jasmine.createSpy(operation).and.returnValue(response) };
      await TestBed.configureTestingModule({
        imports: [SharedModule],
        declarations: [component],
        providers: [
          { provide: OrganizationService, useValue: service },
          { provide: AuthenticationService, useValue: { getCredentials: () => ({ permissions }) } },
          { provide: SettingsService, useValue: { businessDate: new Date(2026, 11, 3), language: { code: 'en' } } },
          {
            provide: ActivatedRoute,
            useFactory: () => ({
              ...TestBed.inject(Router).routerState.root,
              data: of({
                cashierTemplate: {
                  tellerId: 2,
                  cashierId: 7,
                  officeName: 'Head Office',
                  tellerName: 'QA Teller',
                  cashierName: 'Synthetic cashier',
                  startDate: [2026, 12, 1],
                  endDate: [2026, 12, 31],
                  currencyOptions: [{ code: 'NGN', name: 'Nigerian Naira' }],
                },
              }),
            }),
          },
        ],
      }).compileComponents();
      fixture = TestBed.createComponent(component);
      c = fixture.componentInstance;
      fixture.detectChanges();
    });
    afterEach(() => fixture.destroy());
    function draft(): void {
      c.form.patchValue({ currencyCode: 'NGN', txnAmount: 100, txnNote: ' Local cash test ' });
    }
    it('renders the resolved cashier with native inputs and business date', () => {
      expect(fixture.nativeElement.textContent).toContain('Synthetic cashier');
      expect(fixture.nativeElement.textContent).toContain('01 December 2026');
      expect(c.form.value.txnDate).toBe('2026-12-03');
      expect(fixture.nativeElement.querySelector('mat-form-field')).toBeNull();
      expect(fixture.nativeElement.querySelector('input[type=date]')).toBeTruthy();
    });
    it('requires a positive finite amount, valid offered currency, note and date', () => {
      draft();
      expect(c.valid).toBe(true);
      for (const patch of [
        { txnAmount: 0 },
        { txnAmount: -1 },
        { txnAmount: 'bad' },
        { txnAmount: Infinity },
        { currencyCode: 'USD' },
        { txnNote: ' ' },
        { txnDate: '2026-12-04' },
        { txnDate: '2026-02-31' },
      ]) {
        c.form.reset({ txnDate: '2026-12-03', currencyCode: 'NGN', txnAmount: 100, txnNote: 'Test', ...patch });
        expect(c.valid).withContext(JSON.stringify(patch)).toBe(false);
        c.reviewSave();
        c.confirm();
      }
      expect(service[operation]).not.toHaveBeenCalled();
    });
    it('reviews before submitting and invalidates a review after editing', () => {
      draft();
      c.confirm();
      expect(service[operation]).not.toHaveBeenCalled();
      c.reviewSave();
      fixture.detectChanges();
      expect(fixture.nativeElement.querySelector('[aria-label="Review cash operation"]')).toBeTruthy();
      c.form.patchValue({ txnAmount: 200 });
      expect(c.review).toBeNull();
      c.confirm();
      expect(service[operation]).not.toHaveBeenCalled();
    });
    it('sends exactly one reviewed operation with explicit date format', () => {
      draft();
      c.reviewSave();
      c.confirm();
      c.confirm();
      expect(service[operation]).toHaveBeenCalledTimes(1);
      expect(service[operation]).toHaveBeenCalledWith(2, 7, {
        txnDate: '2026-12-03',
        currencyCode: 'NGN',
        txnAmount: 100,
        txnNote: 'Local cash test',
        dateFormat: 'yyyy-MM-dd',
        locale: 'en',
      });
      response.next({ resourceId: 7, subResourceId: 101 });
      response.complete();
      expect(c.notice).toContain('recorded');
      expect(c.locked).toBe(true);
    });
    it('distinguishes a queued approval from a completed posting', () => {
      draft();
      c.reviewSave();
      c.confirm();
      response.next({ commandId: 42 });
      response.complete();
      expect(c.notice).toContain('approval');
      expect(c.notice).not.toContain('recorded');
      expect(c.locked).toBe(true);
    });
    it('preserves draft after explicit rejection and allows correction', () => {
      draft();
      c.reviewSave();
      c.confirm();
      response.error({ status: 400, error: { errors: [{ defaultUserMessage: 'Insufficient cash' }] } });
      expect(c.form.value.txnAmount).toBe(100);
      expect(c.error).toContain('Teller / Cash operation');
      expect(c.error).toContain('Insufficient cash');
      expect(c.locked).toBe(false);
    });
    it('locks retry after unknown server or transport outcomes', () => {
      draft();
      c.reviewSave();
      c.confirm();
      response.error({ status: 0 });
      expect(c.uncertain).toBe(true);
      c.reviewSave();
      c.confirm();
      expect(service[operation]).toHaveBeenCalledTimes(1);
    });
    it('locks an unexpected success identity', () => {
      draft();
      c.reviewSave();
      c.confirm();
      response.next({ resourceId: 99, subResourceId: 101 });
      response.complete();
      expect(c.uncertain).toBe(true);
      expect(c.notice).toBe('');
    });
    it('stops a slow request and keeps an uncertain result locked', fakeAsync(() => {
      draft();
      c.reviewSave();
      c.confirm();
      tick(30001);
      expect(c.uncertain).toBe(true);
      expect(c.saving).toBe(false);
    }));
    it('rechecks permissions before confirmation and hides submission controls', () => {
      draft();
      c.reviewSave();
      permissions = ['READ_TELLER'];
      fixture.detectChanges();
      c.confirm();
      expect(service[operation]).not.toHaveBeenCalled();
      expect(fixture.nativeElement.querySelector('button[type=submit]')).toBeNull();
    });
    it('uses cash-operation permissions rather than cashier assignment access', () => {
      draft();
      permissions = ['ALLOCATECASHIER_TELLER'];
      expect(c.canSave).toBe(false);
      c.reviewSave();
      c.confirm();
      expect(service[operation]).not.toHaveBeenCalled();
      permissions = [operation === 'allocateCash' ? 'ALLOCATECASHTOCASHIER_TELLER' : 'SETTLECASHFROMCASHIER_TELLER'];
      expect(c.canSave).toBe(true);
      c.reviewSave();
      c.confirm();
      expect(service[operation]).toHaveBeenCalledTimes(1);
    });
    it('blocks submission without a complete cashier context', () => {
      draft();
      c.cashierData = {};
      expect(c.valid).toBe(false);
      c.reviewSave();
      c.confirm();
      expect(service[operation]).not.toHaveBeenCalled();
    });
  });
}
