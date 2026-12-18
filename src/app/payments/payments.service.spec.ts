import { TestBed } from '@angular/core/testing';
import { HttpTestingController } from '@angular/common/http/testing';
import { PaymentsService } from './payments.service';

describe('Payment page API contract', () => {
  it('uses separate paged approval, decision and execution endpoints for payment actions', () => {
    const service = TestBed.inject(PaymentsService);
    const http = TestBed.inject(HttpTestingController);
    service.actionPage('OPEN', 25, 25).subscribe();
    const page = http.expectOne((req) => req.url === '/bancro/payments/actions');
    expect(page.request.params.get('offset')).toBe('25');
    expect(page.request.params.get('limit')).toBe('25');
    expect(page.request.params.get('status')).toBe('OPEN');
    page.flush({ pageItems: [], totalFilteredRecords: 0 });
    service.requestAction('payment-1', 'RETURN', 'Wrong beneficiary').subscribe();
    const create = http.expectOne('/bancro/payments/actions');
    expect(create.request.body).toEqual({ paymentId: 'payment-1', actionType: 'RETURN', reason: 'Wrong beneficiary' });
    create.flush({ id: 'action-1' });
    service.decideAction('action-1', 'REJECT', 'Check destination').subscribe();
    const decision = http.expectOne('/bancro/payments/actions/action-1/decision');
    expect(decision.request.body).toEqual({ action: 'REJECT', note: 'Check destination' });
    decision.flush({ status: 'REJECTED' });
    service.executeAction('action-2').subscribe();
    const execution = http.expectOne('/bancro/payments/actions/action-2/execute');
    expect(execution.request.method).toBe('POST');
    execution.flush({ status: 'EXECUTED' });
    http.verify();
  });
  it('passes server filters, offset and limit and preserves the page response', () => {
    const service = TestBed.inject(PaymentsService);
    const http = TestBed.inject(HttpTestingController);
    let received: any;
    service.listPage('SUCCESS', 'NIP', 100, 25).subscribe((value) => (received = value));
    const request = http.expectOne((req) => req.url === '/bancro/payments');
    expect(request.request.params.get('paged')).toBe('true');
    expect(request.request.params.get('offset')).toBe('100');
    expect(request.request.params.get('limit')).toBe('25');
    expect(request.request.params.get('status')).toBe('SUCCESS');
    expect(request.request.params.get('rail')).toBe('NIP');
    request.flush({ totalFilteredRecords: 126, pageItems: [{ id: 'payment-101' }] });
    expect(received.totalFilteredRecords).toBe(126);
    expect(received.pageItems[0].id).toBe('payment-101');
    http.verify();
  });
});
