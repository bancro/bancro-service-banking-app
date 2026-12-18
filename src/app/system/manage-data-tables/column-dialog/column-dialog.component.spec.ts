import { ColumnDialogComponent } from './column-dialog.component';
describe('Native data table field editor', () => {
  let c: ColumnDialogComponent;
  let ref: any;
  beforeEach(() => {
    ref = { close: jasmine.createSpy() };
    c = new ColumnDialogComponent(ref, { codes: [{ name: 'Gender' }], names: ['Existing'] });
  });
  it('requires a field name', () => {
    expect(c.valid).toBe(false);
    c.submit();
    expect(ref.close).not.toHaveBeenCalled();
  });
  it('rejects reserved and duplicate names', () => {
    c.draft.name = 'client_id';
    expect(c.valid).toBe(false);
    c.draft.name = 'existing';
    expect(c.valid).toBe(false);
  });
  it('clears stale type-specific values', () => {
    c.draft.name = 'Answer';
    c.draft.type = 'Dropdown';
    c.typeChanged();
    expect(c.draft.length).toBeUndefined();
    expect(c.valid).toBe(false);
    c.draft.code = 'Gender';
    expect(c.valid).toBe(true);
  });
  it('rejects zero and fractional string length', () => {
    c.draft.name = 'Answer';
    c.draft.length = 0;
    expect(c.valid).toBe(false);
    c.draft.length = 1.5;
    expect(c.valid).toBe(false);
  });
  it('returns trimmed draft with boolean flags', () => {
    c.draft.name = ' Answer ';
    c.submit();
    expect(ref.close.calls.mostRecent().args[0].name).toBe('Answer');
    expect(ref.close.calls.mostRecent().args[0].mandatory).toBe(false);
  });
  it('copies edited fields instead of mutating parent draft', () => {
    const field = {
      name: 'Original',
      type: 'String',
      length: 100,
      mandatory: false,
      unique: false,
      indexed: false,
      originalName: 'Original',
    };
    c = new ColumnDialogComponent(ref, { field, codes: [], names: [] });
    c.draft.name = 'Changed';
    expect(field.name).toBe('Original');
    expect(c.existing).toBe(true);
  });
  it('Cancel returns no draft', () => {
    c.cancel();
    expect(ref.close).toHaveBeenCalledWith();
  });
});
