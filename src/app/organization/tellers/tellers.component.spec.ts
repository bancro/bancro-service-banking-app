import { SharedModule } from 'app/shared/shared.module';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ActivatedRoute, Router } from '@angular/router';
import { of } from 'rxjs';
import { AuthenticationService } from 'app/core/authentication/authentication.service';
import { SettingsService } from 'app/settings/settings.service';
import { TellersComponent } from './tellers.component';
describe('Teller directory native workspace', () => {
  let fixture: ComponentFixture<TellersComponent>;
  let permissions: string[];
  beforeEach(async () => {
    permissions = ['ALL_FUNCTIONS'];
    await TestBed.configureTestingModule({
      imports: [SharedModule],
      declarations: [TellersComponent],
      providers: [
        {
          provide: ActivatedRoute,
          useFactory: (router: Router) => ({
            ...router.routerState.root,
            data: of({
              tellers: Array.from({ length: 12 }, (_, i) => ({
                id: i + 1,
                name: 'Teller ' + String(i + 1).padStart(2, '0'),
                officeName: i ? 'Head Office' : 'Branch',
                status: i ? 'ACTIVE' : 'INACTIVE',
                startDate: [2026, 1, 1],
              })),
            }),
          }),
          deps: [Router],
        },
        { provide: AuthenticationService, useValue: { getCredentials: () => ({ permissions }) } },
        { provide: SettingsService, useValue: { language: { code: 'en' }, dateFormat: 'dd MMMM yyyy' } },
      ],
      errorOnUnknownElements: true,
      errorOnUnknownProperties: true,
    }).compileComponents();
    fixture = TestBed.createComponent(TellersComponent);
    fixture.detectChanges();
  });
  it('renders a native ten-row grid with explicit detail and cashier links', () => {
    expect(fixture.nativeElement.querySelector('mat-card,mat-table,mat-form-field')).toBeNull();
    expect(fixture.nativeElement.querySelectorAll('tbody tr').length).toBe(10);
    expect(fixture.nativeElement.textContent).toContain('Cashiers');
    expect(fixture.nativeElement.querySelector('a[href$="/1/cashiers"]')).not.toBeNull();
  });
  it('pages and sorts the complete resolved directory', () => {
    const c = fixture.componentInstance;
    c.changePage(1);
    fixture.detectChanges();
    expect(fixture.nativeElement.querySelectorAll('tbody tr').length).toBe(2);
    c.descending = true;
    c.page = 0;
    expect(c.visibleRows[0].id).toBe(12);
    c.changePage(7);
    expect(c.page).toBe(0);
  });
  it('filters office and status and resets', () => {
    const c = fixture.componentInstance;
    c.text = 'branch';
    expect(c.filtered.length).toBe(1);
    c.status = 'ACTIVE';
    expect(c.filtered.length).toBe(0);
    fixture.detectChanges();
    expect(fixture.nativeElement.textContent).toContain('No tellers match');
    c.reset();
    expect(c.filtered.length).toBe(12);
  });
  it('hides creation without permission', () => {
    permissions = ['READ_TELLER'];
    fixture.destroy();
    fixture = TestBed.createComponent(TellersComponent);
    fixture.detectChanges();
    expect(fixture.nativeElement.textContent).not.toContain('Create teller');
  });
});
