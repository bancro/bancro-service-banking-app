import { of, Subject, throwError } from 'rxjs';
import { ScheduledPaymentsComponent } from './scheduled-payments.component';
describe('Scheduled payments operations', () => {
  let http: any, auth: any, component: ScheduledPaymentsComponent;
  beforeEach(() => {
    http = jasmine.createSpyObj('HttpClient', ['get', 'post']);
    auth = { getCredentials: () => ({ permissions: ['READ_BANCRO_PAYMENT'] }) };
    component = new ScheduledPaymentsComponent(http, auth);
  });
  afterEach(() => component.ngOnDestroy());
  it('requires payment read permission', () => {
    auth.getCredentials = () => ({ permissions: [] as string[] });
    component.load();
    component.select({ id: 'test' });
    expect(http.get).not.toHaveBeenCalled();
  });
  it('loads a paginated office-scoped list', () => {
    http.get.and.returnValue(of({ pageItems: [{ id: 'test' }], totalFilteredRecords: 1 }));
    component.load();
    expect(component.total).toBe(1);
    expect(http.get.calls.mostRecent().args[1].params.get('limit')).toBe('20');
    expect(http.post).not.toHaveBeenCalled();
  });
  it('ignores stale detail responses', () => {
    const stale = new Subject();
    http.get.and.returnValues(stale, of({ id: 'new' }));
    component.select({ id: 'old' });
    component.select({ id: 'new' });
    stale.next({ id: 'old' });
    expect(component.detail.id).toBe('new');
  });
  it('clears old detail on list reload', () => {
    http.get.and.returnValue(of({ pageItems: [], totalFilteredRecords: 0 }));
    component.detail = { id: 'old' };
    component.load();
    expect(component.detail).toBeNull();
  });
  it('shows a specific error and removes stale list rows', () => {
    http.get.and.returnValue(throwError(() => new Error('unavailable')));
    component.rows = [{ id: 'old' }];
    component.load();
    expect(component.error).toContain('Scheduled payments > List');
    expect(component.rows.length).toBe(0);
    expect(component.loading).toBe(false);
  });
  it('does not page beyond the available records', () => {
    component.total = 1;
    component.page(-1);
    component.page(1);
    expect(http.get).not.toHaveBeenCalled();
  });
  it('renders readable statuses', () => {
    expect(component.label('PENDING_OUTCOME')).toBe('Pending outcome');
  });
  it('never sends an approval or payment mutation', () => {
    http.get.and.returnValue(of({ pageItems: [], totalFilteredRecords: 0 }));
    component.load();
    component.select({ id: 'sample' });
    expect(http.post).not.toHaveBeenCalled();
  });
});
