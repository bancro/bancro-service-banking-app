import { ComponentFixture, TestBed } from '@angular/core/testing';
import { HttpClient } from '@angular/common/http';
import { By } from '@angular/platform-browser';
import { of } from 'rxjs';
import { AuthenticationService } from 'app/core/authentication/authentication.service';
import { HasPermissionDirective } from 'app/directives/has-permission/has-permission.directive';
import { FormImportComponent } from './form-import/form-import.component';
import { MatTabGroup } from '@angular/material/tabs';

import { DataImportComponent } from './data-import.component';

describe('DataImportComponent', () => {
  let component: DataImportComponent;
  let fixture: ComponentFixture<DataImportComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [DataImportComponent, FormImportComponent, HasPermissionDirective],
      errorOnUnknownElements: true,
      errorOnUnknownProperties: true,
      providers: [
        { provide: AuthenticationService, useValue: { getCredentials: () => ({ permissions: ['ALL_FUNCTIONS'] }) } },
        {
          provide: HttpClient,
          useValue: {
            skipErrorHandler() {
              return this;
            },
            get: () => of([]),
          },
        },
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(DataImportComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('renders permitted import links and filters them by name', async () => {
    await fixture.whenStable();
    const input: HTMLInputElement = fixture.nativeElement.querySelector('input[type="search"]');
    input.value = 'Journal Entries';
    input.dispatchEvent(new Event('input'));
    fixture.detectChanges();
    await fixture.whenStable();
    const links: NodeListOf<HTMLAnchorElement> = fixture.nativeElement.querySelectorAll('.import-option');
    expect(links.length).toBe(1);
    expect(links[0].textContent).toContain('Journal Entries');
    expect(links[0].getAttribute('href')).toContain('Journal%20Entries');
  });

  it('renders the real custom-form tab and its empty catalogue state', async () => {
    const tabs = fixture.debugElement.query(By.directive(MatTabGroup)).componentInstance as MatTabGroup;
    tabs.selectedIndex = 1;
    fixture.detectChanges();
    await fixture.whenStable();
    fixture.detectChanges();
    expect(fixture.debugElement.query(By.directive(FormImportComponent))).toBeTruthy();
    expect(fixture.nativeElement.textContent).toContain('Bring your custom data together.');
    expect(fixture.nativeElement.textContent).toContain('No readable custom forms are available.');
  });

  it('resets search and category together', () => {
    component.search = 'missing import';
    component.category = 'Accounts';
    fixture.detectChanges();
    const reset: HTMLButtonElement = fixture.nativeElement.querySelector('.import-filters button');
    reset.click();
    fixture.detectChanges();
    expect(component.search).toBe('');
    expect(component.category).toBe('');
    expect(component.visibleImports.length).toBe(component.imports.length);
  });
});
