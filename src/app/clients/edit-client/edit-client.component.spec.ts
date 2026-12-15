import { DatePipe } from '@angular/common';
import { Dates } from 'app/core/utils/dates';
import { EditClientComponent } from './edit-client.component';
describe('Customer edit calendar values', () => {
  let component: any;
  beforeEach(() => {
    component = Object.create(EditClientComponent.prototype);
    component.dateUtils = new Dates(new DatePipe('en'));
  });
  it('preserves the calendar day for API arrays and the tenant business Date', () => {
    expect(component.iso([2026, 12, 4])).toBe('2026-12-04');
    expect(component.iso(new Date(2026, 11, 4))).toBe('2026-12-04');
  });
  it('does not crash the form for an absent or invalid server date', () => {
    expect(component.iso(null)).toBe('');
    expect(component.iso(new Date(NaN))).toBe('');
  });
});
