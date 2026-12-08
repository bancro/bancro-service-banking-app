import { ComponentFixture, TestBed, waitForAsync } from '@angular/core/testing';
import { HttpTestingController } from '@angular/common/http/testing';
import { MatDialog } from '@angular/material/dialog';
import { AuthenticationService } from '../../core/authentication/authentication.service';
import { SharedModule } from '../../shared/shared.module';
import { DirectivesModule } from '../../directives/directives.module';
import { DocumentTypesComponent } from './document-types.component';

describe('Document type administration', () => {
  let fixture: ComponentFixture<DocumentTypesComponent>;
  let http: HttpTestingController;
  let permissions: string[];
  const type = {
    id: 20,
    category: 'Customer Documents',
    name: 'Address evidence',
    description: '',
    active: true,
    required: true,
    linkedPersonRequired: true,
    version: 3,
  };
  beforeEach(waitForAsync(() => {
    permissions = ['ALL_FUNCTIONS'];
    TestBed.configureTestingModule({
      imports: [SharedModule, DirectivesModule],
      declarations: [DocumentTypesComponent],
      providers: [{ provide: AuthenticationService, useValue: { getCredentials: () => ({ permissions }) } }],
      errorOnUnknownElements: true,
      errorOnUnknownProperties: true,
    }).compileComponents();
  }));
  async function render() {
    fixture = TestBed.createComponent(DocumentTypesComponent);
    http = TestBed.inject(HttpTestingController);
    fixture.detectChanges();
    http.expectOne('/bancro/document-types').flush({ types: [type] });
    await fixture.whenStable();
    fixture.detectChanges();
    return fixture.componentInstance;
  }
  afterEach(() => {
    TestBed.inject(MatDialog).closeAll();
    http?.verify();
  });
  it('renders configured requirements and filters by category and name', async () => {
    const c = await render();
    expect(fixture.nativeElement.textContent).toContain('Required for linked people');
    c.search = 'missing';
    expect(c.filtered.length).toBe(0);
    c.search = 'address';
    c.filter = 'Entity Documents';
    expect(c.filtered.length).toBe(0);
    c.filter = '';
    expect(c.filtered.length).toBe(1);
  });
  it('uses a real popup with labeled native fields and icon buttons', async () => {
    const c = await render();
    c.open();
    fixture.detectChanges();
    await fixture.whenStable();
    const dialog = document.querySelector('.type-editor');
    expect(dialog.querySelectorAll('select').length).toBe(1);
    expect(dialog.querySelectorAll('mifosx-bancro-icon').length).toBe(2);
    expect(dialog.textContent).toContain('Reason for change');
    c.dialogRef.close();
    http.expectNone((request) => request.method !== 'GET');
  });
  it('hides editing controls for read-only users', async () => {
    permissions = ['ALL_FUNCTIONS_READ'];
    await render();
    expect(fixture.nativeElement.textContent).not.toContain('Add document type');
    expect(fixture.nativeElement.querySelector('[aria-label="Edit Address evidence"]')).toBeNull();
  });
  it('requires trimmed name and change reason', async () => {
    const c = await render();
    c.open();
    c.form.patchValue({ name: '   ', reason: '     ' });
    c.save();
    expect(c.saveError).toContain('five');
    http.expectNone((r) => r.method === 'POST');
  });
  it('does not permit retiring a required type', async () => {
    const c = await render();
    c.open(type);
    c.form.patchValue({ active: false, reason: 'Policy change' });
    c.save();
    expect(c.saveError).toContain('Required types must be active');
    http.expectNone((r) => r.method === 'PUT');
  });
  it('sends the reviewed revision and blocks duplicate saves', async () => {
    const c = await render();
    c.open(type);
    c.form.patchValue({ reason: 'Policy review' });
    c.save();
    c.save();
    const request = http.expectOne('/bancro/document-types/20');
    expect(request.request.body.version).toBe(3);
    expect(request.request.body.category).toBe('Customer Documents');
    request.flush({ resourceId: 20, version: 4 });
    await new Promise((resolve) => setTimeout(resolve, 0));
    http.expectOne('/bancro/document-types').flush({ types: [{ ...type, version: 4 }] });
  });
  it('keeps entered data after a server validation error', async () => {
    const c = await render();
    c.open(type);
    c.form.patchValue({ reason: 'Policy review' });
    c.save();
    http
      .expectOne('/bancro/document-types/20')
      .flush('This type changed since review', { status: 400, statusText: 'Bad Request' });
    await new Promise((resolve) => setTimeout(resolve, 0));
    expect(c.form.controls.reason.value).toBe('Policy review');
    expect(c.saveError).toContain('changed');
    expect(c.uncertain).toBe(false);
  });
  it('locks retries after an uncertain server outcome', async () => {
    const c = await render();
    c.open(type);
    c.form.patchValue({ reason: 'Policy review' });
    c.save();
    http.expectOne('/bancro/document-types/20').flush({}, { status: 500, statusText: 'Error' });
    await new Promise((resolve) => setTimeout(resolve, 0));
    c.save();
    expect(c.uncertain).toBe(true);
    http.expectNone((r) => r.method === 'PUT');
  });
});
