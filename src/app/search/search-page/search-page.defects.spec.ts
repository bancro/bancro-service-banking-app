import { of, BehaviorSubject } from 'rxjs';
import { TestBed } from '@angular/core/testing';
import { CommonModule } from '@angular/common';
import { MatPaginatorModule } from '@angular/material/paginator';
import { NoopAnimationsModule } from '@angular/platform-browser/animations';
import { ActivatedRoute, Router } from '@angular/router';
import { SearchPageComponent } from './search-page.component';
describe('Search deposit routing and result count', () => {
  let router: any, component: SearchPageComponent;
  beforeEach(() => {
    router = { navigate: jasmine.createSpy() };
    component = new SearchPageComponent({ data: of({ searchResults: [{ entityId: 550 }] }) } as any, router);
  });
  it('opens recurring and fixed deposits in their own account screens', () => {
    component.navigate({
      entityType: 'SAVING',
      entityId: 550,
      parentId: 566,
      subEntityType: 'depositAccountType.recurringDeposit',
    });
    expect(router.navigate).toHaveBeenCalledWith(['clients', 566, 'recurringdeposits', 550]);
    component.navigate({
      entityType: 'SAVING',
      entityId: 558,
      parentId: 566,
      subEntityType: 'depositAccountType.fixedDeposit',
    });
    expect(router.navigate).toHaveBeenCalledWith(['clients', 566, 'fixed-deposits-accounts', 558]);
  });
  it('preserves ordinary savings routes', () => {
    component.navigate({
      entityType: 'SAVING',
      entityId: 552,
      parentId: 566,
      subEntityType: 'depositAccountType.savingsDeposit',
    });
    expect(router.navigate).toHaveBeenCalledWith(['clients', 566, 'savings-accounts', 552, 'transactions']);
  });
});

describe('Search conditional paginator integration', () => {
  it('counts results when the paginator appears after an empty search and supports subsequent pages', async () => {
    const results = new BehaviorSubject({ searchResults: [] as any[] });
    await TestBed.configureTestingModule({
      imports: [CommonModule, MatPaginatorModule, NoopAnimationsModule],
      declarations: [SearchPageComponent],
      providers: [
        { provide: ActivatedRoute, useValue: { data: results } },
        { provide: Router, useValue: {} },
      ],
    })
      .overrideComponent(SearchPageComponent, {
        set: {
          template: '<mat-paginator *ngIf="hasResults" [pageSize]="10"></mat-paginator>',
        },
      })
      .compileComponents();
    const fixture = TestBed.createComponent(SearchPageComponent);
    fixture.detectChanges();
    results.next({ searchResults: Array.from({ length: 12 }, (_, entityId) => ({ entityId })) });
    fixture.detectChanges();
    await fixture.whenStable();
    fixture.detectChanges();
    const paginator = fixture.componentInstance.dataSource.paginator;
    expect(paginator).toBeTruthy();
    expect(paginator.length).toBe(12);
    paginator.nextPage();
    expect(paginator.pageIndex).toBe(1);
    results.next({ searchResults: [] });
    fixture.detectChanges();
    results.next({ searchResults: [{ entityId: 550 }] });
    fixture.detectChanges();
    await fixture.whenStable();
    fixture.detectChanges();
    expect(fixture.componentInstance.dataSource.paginator.length).toBe(1);
    fixture.destroy();
    results.complete();
  });
});
