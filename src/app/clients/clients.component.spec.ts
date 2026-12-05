import { ComponentFixture, TestBed, waitForAsync } from '@angular/core/testing';
import { of, Subject, throwError } from 'rxjs';
import { environment } from 'environments/environment';
import { SharedModule } from '../shared/shared.module';
import { AuthenticationService } from '../core/authentication/authentication.service';
import { ClientsService } from './clients.service';
import { ClientsComponent } from './clients.component';

describe('Native client directory', () => {
  let fixture: ComponentFixture<ClientsComponent>;
  let search: jasmine.Spy;
  let permissions: string[];
  const preload = environment.preloadClients;
  const client: any = {
    id: 17,
    displayName: 'Ada Okafor',
    accountNumber: '000017',
    externalId: null,
    status: { code: 'clientStatusType.active', value: 'Active' },
    officeName: 'Lagos',
  };
  beforeEach(waitForAsync(() => {
    environment.preloadClients = true;
    permissions = ['ALL_FUNCTIONS'];
    search = jasmine.createSpy('searchByText').and.returnValue(of({ content: [client], totalElements: 120 }));
    TestBed.configureTestingModule({
      imports: [SharedModule],
      declarations: [ClientsComponent],
      providers: [
        { provide: ClientsService, useValue: { searchByText: search } },
        { provide: AuthenticationService, useValue: { getCredentials: () => ({ permissions }) } },
      ],
      errorOnUnknownElements: true,
      errorOnUnknownProperties: true,
    }).compileComponents();
  }));
  afterEach(() => {
    environment.preloadClients = preload;
  });
  const render = () => {
    fixture = TestBed.createComponent(ClientsComponent);
    fixture.detectChanges();
  };
  it('renders native controls, the backend total and an accessible profile link', () => {
    render();
    const page: HTMLElement = fixture.nativeElement;
    expect(page.querySelector('mat-table, mat-checkbox, mat-form-field')).toBeNull();
    expect(page.querySelector('.bc-record-count').textContent).toContain('120');
    expect(page.querySelector('a.client-name').textContent).toBe('Ada Okafor');
    expect(page.querySelector('.client-id').textContent).toContain('17');
    expect(page.querySelectorAll('tbody tr').length).toBe(1);
    expect(search).toHaveBeenCalledWith('', 0, 10, '', '', true);
  });
  it('requests the next backend page and resets to page zero with one search request', async () => {
    render();
    fixture.nativeElement.querySelector('.mat-paginator-navigation-next').click();
    fixture.detectChanges();
    expect(search).toHaveBeenCalledWith('', 1, 10, '', '', true);
    await fixture.whenStable();
    const input: HTMLInputElement = fixture.nativeElement.querySelector('#client-search');
    input.value = ' Ada ';
    input.dispatchEvent(new Event('input'));
    fixture.detectChanges();
    search.calls.reset();
    fixture.nativeElement.querySelector('form').dispatchEvent(new Event('submit', { cancelable: true }));
    fixture.detectChanges();
    expect(search.calls.count()).toBe(1);
    expect(search).toHaveBeenCalledWith('Ada', 0, 10, '', '', true);
    expect(fixture.componentInstance.currentPage).toBe(0);
  });
  it('uses backend sorting and resets the page when a header is selected', () => {
    render();
    fixture.componentInstance.currentPage = 2;
    fixture.nativeElement.querySelector('th button').click();
    fixture.detectChanges();
    expect(search).toHaveBeenCalledWith('', 0, 10, 'displayName', 'asc', true);
    expect(fixture.nativeElement.querySelector('th').getAttribute('aria-sort')).toBe('ascending');
  });
  it('cancels superseded requests and cancels on page destruction', () => {
    const first = new Subject<any>();
    const second = new Subject<any>();
    search.and.returnValues(first, second);
    render();
    expect(first.observers.length).toBe(1);
    fixture.componentInstance.search('Ada');
    expect(first.observers.length).toBe(0);
    expect(second.observers.length).toBe(1);
    fixture.destroy();
    expect(second.observers.length).toBe(0);
  });
  it('distinguishes an error from no matches and lets the user retry', () => {
    search.and.returnValue(throwError({ status: 500 }));
    render();
    expect(fixture.nativeElement.querySelector('[role=alert]').textContent).toContain('Unable to load');
    expect(fixture.nativeElement.textContent).not.toContain('No matching clients');
    search.and.returnValue(of({ content: [], totalElements: 0 }));
    fixture.nativeElement.querySelector('[role=alert] button').click();
    fixture.detectChanges();
    expect(fixture.nativeElement.querySelector('[role=alert]')).toBeNull();
    expect(fixture.nativeElement.textContent).toContain('No matching clients');
  });
  it('preserves create permission checks', () => {
    permissions = ['READ_CLIENT'];
    render();
    expect(fixture.nativeElement.querySelector('.bc-page-header .bc-actions').children.length).toBe(0);
    expect(fixture.nativeElement.querySelector('a.client-name')).not.toBeNull();
  });
  it('honours the setting that waits for a search before loading clients', () => {
    environment.preloadClients = false;
    render();
    expect(search).not.toHaveBeenCalled();
    expect(fixture.nativeElement.querySelector('.bc-state h3').textContent).toBe('Find a customer');
  });
});
