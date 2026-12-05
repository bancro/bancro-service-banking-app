import { ComponentFixture, TestBed } from '@angular/core/testing';
import { Router } from '@angular/router';
import { SearchToolComponent } from './search-tool.component';

describe('SearchToolComponent native shared search', () => {
  let fixture: ComponentFixture<SearchToolComponent>;
  let navigate: jasmine.Spy;
  beforeEach(async () => {
    await TestBed.configureTestingModule({ declarations: [SearchToolComponent] }).compileComponents();
    fixture = TestBed.createComponent(SearchToolComponent);
    navigate = spyOn(TestBed.inject(Router), 'navigate').and.returnValue(Promise.resolve(true));
    fixture.detectChanges();
  });
  it('submits the query and selected resource through the existing search route', () => {
    const input = fixture.nativeElement.querySelector('input');
    input.value = '  Ada  ';
    input.dispatchEvent(new Event('input'));
    const select = fixture.nativeElement.querySelector('select');
    select.value = 'loans';
    select.dispatchEvent(new Event('change'));
    fixture.nativeElement.querySelector('form').dispatchEvent(new Event('submit'));
    expect(navigate).toHaveBeenCalledWith(['/search'], { queryParams: { query: 'Ada', resource: 'loans' } });
  });
  it('keeps every search category and accessible native controls', () => {
    expect(fixture.nativeElement.querySelectorAll('select option').length).toBe(6);
    expect(fixture.nativeElement.querySelector('input').getAttribute('aria-label')).toBeTruthy();
    expect(fixture.nativeElement.querySelector('button').getAttribute('aria-label')).toBeTruthy();
    expect(fixture.nativeElement.querySelector('mat-select')).toBeNull();
  });
  it('does not navigate on blank search', () => {
    fixture.componentInstance.query.setValue('  ');
    fixture.nativeElement.querySelector('form').dispatchEvent(new Event('submit'));
    expect(navigate).not.toHaveBeenCalled();
  });
});
