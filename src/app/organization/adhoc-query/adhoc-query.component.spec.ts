import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ActivatedRoute } from '@angular/router';
import { of } from 'rxjs';
import { AuthenticationService } from 'app/core/authentication/authentication.service';
import { AdhocQueryComponent } from './adhoc-query.component';
describe('AdhocQueryComponent rendered route', () => {
  let fixture: ComponentFixture<AdhocQueryComponent>;
  beforeEach(async () => {
    const record = {
      id: 7,
      name: 'Synthetic data job',
      query: 'SELECT 1',
      tableName: 'qa_destination',
      tableFields: 'id',
      email: '',
      isActive: false,
      reportRunFrequency: 5,
      reportRunEvery: 3,
      reportRunFrequencies: [{ id: 1 }, { id: 5 }],
    };
    await TestBed.configureTestingModule({
      declarations: [AdhocQueryComponent],
      providers: [
        { provide: ActivatedRoute, useValue: { data: of({ adhocQueries: [record] }) } },
        { provide: AuthenticationService, useValue: { getCredentials: () => ({ permissions: ['ALL_FUNCTIONS'] }) } },
      ],
    }).compileComponents();
    fixture = TestBed.createComponent(AdhocQueryComponent);
    fixture.detectChanges();
  });
  it('renders the real page without legacy material fields', () => {
    expect(fixture.nativeElement.textContent).toContain('Synthetic data job');
    expect(fixture.nativeElement.querySelector('mat-form-field')).toBeNull();
    expect(fixture.componentInstance.loaded).toBe(true);
  });
  it('preserves the stored schedule and field data', () => {
    expect(fixture.componentInstance.entries[0].reportRunFrequency).toBe(5);
  });
});
