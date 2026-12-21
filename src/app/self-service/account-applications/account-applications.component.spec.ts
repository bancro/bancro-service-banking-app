import { of, Subject, throwError } from 'rxjs';
import { TestBed } from '@angular/core/testing';
import { HttpClient } from '@angular/common/http';
import { RouterTestingModule } from '@angular/router/testing';
import { NoopAnimationsModule } from '@angular/platform-browser/animations';
import { AuthenticationService } from 'app/core/authentication/authentication.service';
import { SelfServiceModule } from '../self-service.module';
import { AccountApplicationsComponent } from './account-applications.component';

describe('Account application review', () => {
  let component: AccountApplicationsComponent;
  let http: any;
  let auth: any;
  let dialog: any;
  beforeEach(() => {
    http = jasmine.createSpyObj('http', ['get', 'post']);
    http.get.and.returnValue(of({ pageItems: [], totalFilteredRecords: 0 }));
    http.post.and.returnValue(of({ requestId: 7 }));
    auth = { getCredentials: () => ({ permissions: ['READ_SAVINGSACCOUNT'] }) };
    dialog = { open: jasmine.createSpy().and.returnValue({ close: jasmine.createSpy() }) };
    component = new AccountApplicationsComponent(http, auth, dialog);
  });
  it('filters account types by permission and never queries an unauthorized type', () => {
    expect(component.allowedTypes.map((item) => item.code)).toEqual(['SAVINGSACCOUNT']);
    component.type = 'LOAN';
    component.load();
    expect(http.get).not.toHaveBeenCalled();
    expect(component.error).toContain('permission');
  });
  it('limits internal transfers to authorized reviewers and sends the transfer decision type', () => {
    auth.getCredentials = () => ({ permissions: ['READ_ACCOUNTTRANSFER', 'CREATE_ACCOUNTTRANSFER_CHECKER'] });
    component.ngOnInit();
    expect(component.type).toBe('ACCOUNTTRANSFER');
    expect(component.allowedTypes.map((item) => item.code)).toEqual(['ACCOUNTTRANSFER']);
    component.selected = { id: 22, entity: 'ACCOUNTTRANSFER', canDecide: true };
    component.decide('approve');
    expect(http.post.calls.mostRecent().args[2].params.get('type')).toBe('ACCOUNTTRANSFER');
  });
  it('sends type, search and pagination to the server', () => {
    component.page = 2;
    component.search = ' 17 ';
    http.get.and.returnValue(of({ pageItems: [{ id: 1 }], totalFilteredRecords: 30 }));
    component.load();
    const params = http.get.calls.mostRecent().args[1].params;
    expect(params.get('type')).toBe('SAVINGSACCOUNT');
    expect(params.get('offset')).toBe('20');
    expect(params.get('search')).toBe('17');
  });
  it('blocks own decisions and double clicks', () => {
    component.selected = { id: 7, entity: 'SAVINGSACCOUNT', canDecide: false };
    component.decide('approve');
    expect(http.post).not.toHaveBeenCalled();
    component.selected.canDecide = true;
    http.post.and.returnValue(new Subject());
    component.decide('approve');
    component.decide('reject');
    component.close();
    expect(http.post.calls.count()).toBe(1);
    expect(component.selected.id).toBe(7);
  });
  it('requires refresh after an ambiguous failure', () => {
    component.selected = { id: 7, entity: 'SAVINGSACCOUNT', canDecide: true };
    http.post.and.returnValue(throwError(new Error('timeout')));
    component.decide('approve');
    component.decide('approve');
    expect(http.post.calls.count()).toBe(1);
    expect(component.decisionError).toContain('refresh');
  });
  it('requires checker access and a meaningful reason for correction', () => {
    component.selected = {
      id: 7,
      entity: 'SAVINGSACCOUNT',
      canDecide: true,
      digitalApplicationId: 'app-1',
      digitalApplicationRevision: 2,
    };
    component.correctionNote = 'Please select the correct savings product.';
    component.requestCorrection();
    expect(http.post).not.toHaveBeenCalled();
    auth.getCredentials = () => ({ permissions: ['READ_SAVINGSACCOUNT', 'CREATE_SAVINGSACCOUNT_CHECKER'] });
    component.requestCorrection();
    expect(http.post.calls.mostRecent().args[0]).toBe('/bancro/digital-banking/savings-applications/app-1/correction');
    expect(http.post.calls.mostRecent().args[1]).toEqual({
      revision: 2,
      note: 'Please select the correct savings product.',
    });
    expect(component.notice).toContain('returned for correction');
  });
  it('preserves correction reason and blocks retries after uncertain outcome', () => {
    auth.getCredentials = () => ({ permissions: ['ALL_FUNCTIONS'] });
    component.selected = {
      entity: 'SAVINGSACCOUNT',
      canDecide: true,
      digitalApplicationId: 'app-1',
      digitalApplicationRevision: 1,
    };
    component.correctionNote = 'Review the published product terms.';
    http.post.and.returnValue(throwError(new Error('timeout')));
    component.requestCorrection();
    component.requestCorrection();
    expect(http.post.calls.count()).toBe(1);
    expect(component.correctionNote).toBe('Review the published product terms.');
    expect(component.decisionError).toContain('refresh');
  });
  it('routes each product correction with its own checker permission', () => {
    for (const [entity, type] of Object.entries({
      LOAN: 'LOAN',
      FIXEDDEPOSITACCOUNT: 'FIXED_DEPOSIT',
      RECURRINGDEPOSITACCOUNT: 'RECURRING_DEPOSIT',
      SHAREACCOUNT: 'SHARES',
    })) {
      auth.getCredentials = () => ({ permissions: ['READ_' + entity, 'CREATE_' + entity + '_CHECKER'] });
      component.type = entity;
      component.selected = { entity, canDecide: true, digitalApplicationId: 'app-2', digitalApplicationRevision: 1 };
      component.correctionNote = 'Please correct your requested amount.';
      component.requestCorrection();
      expect(http.post.calls.mostRecent().args[0]).toBe(
        '/bancro/digital-banking/product-applications/' + type + '/app-2/correction',
      );
      expect(http.post.calls.mostRecent().args[1].revision).toBe(1);
    }
  });
  it('does not use a savings checker permission for a deposit correction', () => {
    auth.getCredentials = () => ({ permissions: ['READ_FIXEDDEPOSITACCOUNT', 'CREATE_SAVINGSACCOUNT_CHECKER'] });
    component.type = 'FIXEDDEPOSITACCOUNT';
    component.selected = { entity: 'FIXEDDEPOSITACCOUNT', canDecide: true, digitalApplicationId: 'app-2' };
    component.correctionNote = 'Please correct your requested amount.';
    component.requestCorrection();
    expect(http.post).not.toHaveBeenCalled();
  });
  it('includes recurring contribution fields in the checker summary', () => {
    component.selected = {
      changes: {
        mandatoryRecommendedDepositAmount: '1000',
        expectedFirstDepositOnDate: '2026-12-18',
        recurringFrequency: '1',
        recurringFrequencyType: '2',
        dateFormat: 'yyyy-MM-dd',
      },
    };
    expect(component.changeKeys).toEqual([
      'mandatoryRecommendedDepositAmount',
      'expectedFirstDepositOnDate',
      'recurringFrequency',
      'recurringFrequencyType',
    ]);
    expect(component.labels.mandatoryRecommendedDepositAmount).toBe('Contribution per installment');
    expect(component.displayChange('recurringFrequencyType')).toBe('Months');
    expect(component.displayChange('expectedFirstDepositOnDate')).toBe('2026-12-18');
  });
  it('renders a request using the actual shared module and template', async () => {
    http.get.and.returnValue(
      of({
        pageItems: [
          {
            id: 7,
            entity: 'SAVINGSACCOUNT',
            action: 'CREATE',
            changes: { clientId: '17', productId: '4' },
            maker: 'maker',
            office: 'Head Office',
            canDecide: true,
          },
        ],
        totalFilteredRecords: 1,
      }),
    );
    await TestBed.configureTestingModule({
      imports: [SelfServiceModule, RouterTestingModule, NoopAnimationsModule],
      providers: [
        { provide: HttpClient, useValue: http },
        { provide: AuthenticationService, useValue: auth },
      ],
    }).compileComponents();
    const fixture = TestBed.createComponent(AccountApplicationsComponent);
    fixture.detectChanges();
    expect(fixture.nativeElement.querySelector('tbody').textContent).toContain('Customer 17');
    expect(fixture.nativeElement.textContent).toContain('Account applications');
    fixture.destroy();
  });
  it('explains fixed-deposit funding at activation in the actual review dialog', async () => {
    const row = {
      id: 819,
      entity: 'FIXEDDEPOSITACCOUNT',
      action: 'CREATE',
      maker: 'synthetic customer',
      office: 'Head Office',
      canDecide: true,
      changes: { fundingSavingsAccountId: '42', depositAmount: '10000' },
    };
    auth.getCredentials = () => ({ permissions: ['READ_FIXEDDEPOSITACCOUNT', 'CREATE_FIXEDDEPOSITACCOUNT_CHECKER'] });
    http.get.and.returnValue(of({ pageItems: [row], totalFilteredRecords: 1 }));
    await TestBed.configureTestingModule({
      imports: [SelfServiceModule, RouterTestingModule, NoopAnimationsModule],
      providers: [
        { provide: HttpClient, useValue: http },
        { provide: AuthenticationService, useValue: auth },
      ],
    }).compileComponents();
    const fixture = TestBed.createComponent(AccountApplicationsComponent);
    fixture.detectChanges();
    (fixture.nativeElement.querySelector('tbody button') as HTMLButtonElement).click();
    fixture.detectChanges();
    await fixture.whenStable();
    const text = document.querySelector('mat-dialog-container').textContent;
    expect(text).toContain('Funding savings account ID');
    expect(text).toContain('does not debit or reserve money');
    expect(text).toContain('10,000.00');
    expect(http.post).not.toHaveBeenCalled();
    fixture.componentInstance.close();
    fixture.destroy();
  });
  it('explains missing KYC and prevents approval while retaining rejection', async () => {
    const row = {
      id: 819,
      entity: 'FIXEDDEPOSITACCOUNT',
      action: 'CREATE',
      maker: 'synthetic customer',
      office: 'Head Office',
      canDecide: true,
      missingKycRequirements: ['Customer: provide proof of address'],
      changes: { fundingSavingsAccountId: '42', depositAmount: '10000' },
    };
    auth.getCredentials = () => ({ permissions: ['READ_FIXEDDEPOSITACCOUNT', 'CREATE_FIXEDDEPOSITACCOUNT_CHECKER'] });
    http.get.and.returnValue(of({ pageItems: [row], totalFilteredRecords: 1 }));
    await TestBed.configureTestingModule({
      imports: [SelfServiceModule, RouterTestingModule, NoopAnimationsModule],
      providers: [
        { provide: HttpClient, useValue: http },
        { provide: AuthenticationService, useValue: auth },
      ],
    }).compileComponents();
    const fixture = TestBed.createComponent(AccountApplicationsComponent);
    fixture.detectChanges();
    (fixture.nativeElement.querySelector('tbody button') as HTMLButtonElement).click();
    fixture.detectChanges();
    await fixture.whenStable();
    const renderedDialog = document.querySelector('mat-dialog-container');
    expect(renderedDialog.textContent).toContain('Customer: provide proof of address');
    const buttons = Array.from(renderedDialog.querySelectorAll('button')) as HTMLButtonElement[];
    expect(buttons.find((button) => button.textContent.includes('Approve application')).disabled).toBe(true);
    expect(buttons.find((button) => button.textContent.includes('Reject')).disabled).toBe(false);
    fixture.componentInstance.decide('approve');
    expect(http.post).not.toHaveBeenCalled();
    fixture.componentInstance.close();
    fixture.destroy();
  });
  it('shows fee and total debit with currency precision in the actual review dialog', async () => {
    auth.getCredentials = () => ({ permissions: ['READ_ACCOUNTTRANSFER', 'CREATE_ACCOUNTTRANSFER_CHECKER'] });
    const row = {
      id: 816,
      entity: 'ACCOUNTTRANSFER',
      action: 'CREATE',
      maker: 'synthetic customer',
      office: 'Head Office',
      canDecide: true,
      changes: {
        transferPurpose: 'RECURRING_CONTRIBUTION',
        transferAmount: '125.50',
        transferFee: '2.500000',
        totalDebitAmount: '128.000000',
        currencyCode: 'NGN',
      },
    };
    http.get.and.returnValue(of({ pageItems: [row], totalFilteredRecords: 1 }));
    await TestBed.configureTestingModule({
      imports: [SelfServiceModule, RouterTestingModule, NoopAnimationsModule],
      providers: [
        { provide: HttpClient, useValue: http },
        { provide: AuthenticationService, useValue: auth },
      ],
    }).compileComponents();
    const fixture = TestBed.createComponent(AccountApplicationsComponent);
    fixture.detectChanges();
    (fixture.nativeElement.querySelector('tbody button') as HTMLButtonElement).click();
    fixture.detectChanges();
    await fixture.whenStable();
    const text = document.querySelector('mat-dialog-container').textContent;
    expect(text).toContain('Transfer fee');
    expect(text).toContain('Review recurring-deposit contribution');
    expect(text).toContain('updates the deposit instalment schedule');
    expect(text).toContain('2.50');
    expect(text).toContain('128.00');
    expect(text).not.toContain('2.500000');
    expect(text).toContain('credits their recurring deposit');
    expect(text).toContain('Approve contribution');
    expect(text).not.toContain('destination receives the transfer amount');
    fixture.componentInstance.close();
    fixture.destroy();
  });
});
