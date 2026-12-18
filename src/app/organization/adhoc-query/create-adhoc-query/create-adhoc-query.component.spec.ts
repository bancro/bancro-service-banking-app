import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ActivatedRoute } from '@angular/router';
import { of } from 'rxjs';
import { AuthenticationService } from 'app/core/authentication/authentication.service';
import { CreateAdhocQueryComponent } from './create-adhoc-query.component';
describe('CreateAdhocQueryComponent rendered route', () => {
  let fixture: ComponentFixture<CreateAdhocQueryComponent>;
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
      declarations: [CreateAdhocQueryComponent],
      providers: [
        { provide: ActivatedRoute, useValue: { data: of({ adhocQueryTemplate: record }) } },
        { provide: AuthenticationService, useValue: { getCredentials: () => ({ permissions: ['ALL_FUNCTIONS'] }) } },
      ],
    }).compileComponents();
    fixture = TestBed.createComponent(CreateAdhocQueryComponent);
    fixture.detectChanges();
  });
  it('renders the real page without legacy material fields', () => {
    expect(fixture.nativeElement.textContent).toContain('Query configuration');
    expect(fixture.nativeElement.querySelector('mat-form-field')).toBeNull();
    expect(fixture.componentInstance.loaded).toBe(true);
  });
  it('preserves the stored schedule and field data', () => {
    expect(fixture.componentInstance.frequency).toBe(5);
    expect(fixture.componentInstance.every).toBe(3);
    expect(fixture.nativeElement.querySelector('[name=tableName]').value).toBe('qa_destination');
  });
});
