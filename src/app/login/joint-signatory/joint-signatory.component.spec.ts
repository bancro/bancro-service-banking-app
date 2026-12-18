import { of } from 'rxjs';
import { JointSignatoryComponent } from './joint-signatory.component';

describe('Joint signatory consent rules', () => {
  let component: JointSignatoryComponent;
  let session: any;
  beforeEach(() => {
    session = { post: jasmine.createSpy('post').and.callFake(() => of(component.request)) };
    component = new JointSignatoryComponent(session, { snapshot: { paramMap: { get: () => 'request-1' } } } as any);
    component.request = {
      id: 'request-1',
      status: 'PENDING_EVIDENCE',
      consent_version: 2,
      required_approvals: 2,
      currentSignatoryUserId: 11,
      signatories: [{ userId: 11, evidenceName: 'own.pdf' }, { userId: 12 }, { userId: 13 }],
    };
  });
  it('allows a modern holder to consent with their own evidence before other holders upload', () => {
    component.confirmed = true;
    component.decide(true);
    expect(session.post).toHaveBeenCalledWith('/self/bancro/joint-withdrawals/request-1/decision', {
      decision: 'APPROVED',
      note: '',
    });
  });
  it('does not allow consent without own evidence or explicit review', () => {
    component.decide(true);
    component.confirmed = true;
    component.request.signatories[0].evidenceName = '';
    component.decide(true);
    expect(session.post).not.toHaveBeenCalled();
  });
  it('preserves the two-proof requirement for legacy requests', () => {
    component.request.consent_version = 1;
    component.request.signatories.pop();
    expect(component.ready).toBe(false);
    component.request.signatories[1].evidenceName = 'other.pdf';
    expect(component.ready).toBe(true);
  });
  it('does not permit consent on a cancelled request', () => {
    component.request.status = 'CANCELLED';
    component.confirmed = true;
    component.decide(true);
    expect(session.post).not.toHaveBeenCalled();
  });
});
