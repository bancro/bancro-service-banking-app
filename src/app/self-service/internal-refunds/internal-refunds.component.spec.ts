import { of, Subject, throwError } from 'rxjs';
import { InternalRefundsComponent } from './internal-refunds.component';
import { TestBed } from '@angular/core/testing';
import { HttpClient } from '@angular/common/http';
import { RouterTestingModule } from '@angular/router/testing';
import { NoopAnimationsModule } from '@angular/platform-browser/animations';
import { AuthenticationService } from 'app/core/authentication/authentication.service';
import { SelfServiceModule } from '../self-service.module';
describe('Internal refund review', () => {
  let c: InternalRefundsComponent;
  let http: any;
  let auth: any;
  beforeEach(() => {
    http = jasmine.createSpyObj('http', ['get', 'post']);
    http.get.and.returnValue(of({ pageItems: [], totalFilteredRecords: 0 }));
    http.post.and.returnValue(of({ id: 'r', state: 'REFUNDED' }));
    auth = {
      getCredentials: () => ({
        userId: 2,
        permissions: [
          'READ_ACCOUNTTRANSFER',
          'UNDOTRANSACTION_SAVINGSACCOUNT',
          'UNDOTRANSACTION_SAVINGSACCOUNT_CHECKER',
        ],
      }),
    };
    c = new InternalRefundsComponent(http, auth);
  });
  it('does not query the queue without read permission', () => {
    auth.getCredentials = () => ({ permissions: [] as string[] });
    c.load();
    expect(http.get).not.toHaveBeenCalled();
  });
  it('requests backend paging and selected status', () => {
    c.page = 2;
    c.status = 'REFUNDED';
    http.get.and.returnValue(of({ pageItems: [{ id: 'r' }], totalFilteredRecords: 30 }));
    c.load();
    const params = http.get.calls.mostRecent().args[1].params;
    expect(params.get('offset')).toBe('20');
    expect(params.get('status')).toBe('REFUNDED');
  });
  it('blocks self approval and decisions without full details', () => {
    c.selected = { id: 'r', state: 'PENDING', maker_id: 2, amount: 125.5 };
    c.reason = 'Reviewed';
    c.decide('approve');
    expect(http.post).not.toHaveBeenCalled();
    c.selected.maker_id = 1;
    delete c.selected.amount;
    c.decide('approve');
    expect(http.post).not.toHaveBeenCalled();
  });
  it('posts a valid independent decision only once while pending', () => {
    c.selected = { id: 'r', state: 'PENDING', maker_id: 1, amount: 125.5 };
    c.reason = 'Reviewed';
    http.post.and.returnValue(new Subject());
    c.decide('approve');
    c.decide('approve');
    expect(http.post).toHaveBeenCalledTimes(1);
    expect(http.post.calls.mostRecent().args[1]).toEqual({ decision: 'approve', reason: 'Reviewed' });
  });
  it('preserves notes and disables blind retries after an uncertain result', () => {
    c.transferId = 'transfer';
    c.proposalReason = 'Mistaken transfer';
    http.post.and.returnValue(throwError(() => new Error('timeout')));
    c.propose();
    c.propose();
    expect(http.post).toHaveBeenCalledTimes(1);
    expect(c.proposalReason).toBe('Mistaken transfer');
    expect(c.uncertain).toBe(true);
  });
  it('refreshes request state before allowing another decision', () => {
    c.uncertain = true;
    http.get.and.returnValue(of({ id: 'r', state: 'REFUNDED', maker_id: 1, amount: 125.5 }));
    c.review('r');
    expect(c.uncertain).toBe(false);
    expect(c.canDecide).toBe(false);
  });
  it('rejects missing or control-character notes', () => {
    expect(c.valid(' ')).toBe(false);
    expect(c.valid('bad\nreason')).toBe(false);
    expect(c.valid('Reviewed transfer')).toBe(true);
  });
  it('renders the real screen and request controls', async () => {
    await TestBed.configureTestingModule({
      imports: [SelfServiceModule, RouterTestingModule, NoopAnimationsModule],
      providers: [
        { provide: HttpClient, useValue: http },
        { provide: AuthenticationService, useValue: auth },
      ],
    }).compileComponents();
    const fixture = TestBed.createComponent(InternalRefundsComponent);
    fixture.detectChanges();
    expect(fixture.nativeElement.textContent).toContain('Transfer refunds');
    expect(fixture.nativeElement.textContent).toContain('Request independent review');
    fixture.destroy();
  });
});
