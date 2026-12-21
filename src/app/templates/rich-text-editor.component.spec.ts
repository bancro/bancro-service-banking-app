import { ComponentFixture, TestBed } from '@angular/core/testing';
import { RichTextEditorComponent } from './rich-text-editor.component';

describe('Bancro document editor', () => {
  let fixture: ComponentFixture<RichTextEditorComponent>;
  let component: RichTextEditorComponent;
  beforeEach(async () => {
    await TestBed.configureTestingModule({ imports: [RichTextEditorComponent] }).compileComponents();
    fixture = TestBed.createComponent(RichTextEditorComponent);
    component = fixture.componentInstance;
  });
  afterEach(() => fixture.destroy());

  it('opens existing headings, links, lists, tables and customer placeholders without emitting a save', () => {
    const changed = jasmine.createSpy('changed');
    component.registerOnChange(changed);
    component.writeValue(
      '<h2>Welcome {{client.displayName}}</h2><ul><li><p>Account</p></li></ul>' +
        '<p><a href="https://bancro.io">Bancro</a></p><table><tbody><tr><td><p>Balance</p></td></tr></tbody></table>',
    );
    fixture.detectChanges();
    expect(fixture.nativeElement.querySelector('h2').textContent).toContain('{{client.displayName}}');
    expect(fixture.nativeElement.querySelectorAll('table td').length).toBe(1);
    expect(fixture.nativeElement.querySelector('a').getAttribute('href')).toBe('https://bancro.io');
    expect(changed).not.toHaveBeenCalled();
  });

  it('round trips changed HTML and inserts placeholders as literal text', () => {
    let saved = '';
    component.registerOnChange((value) => (saved = value));
    component.writeValue('<p>Welcome </p>');
    fixture.detectChanges();
    component.editor.commands.focus('end');
    component.insertText('{{client.displayName}}');
    expect(saved).toContain('{{client.displayName}}');
    component.writeValue(saved);
    expect(component.editor.getHTML()).toBe(saved);
  });

  it('honours form and permission disabling independently', () => {
    fixture.detectChanges();
    component.disabled = true;
    component.setDisabledState(false);
    component.insertText('must not save');
    expect(component.editor.isEditable).toBe(false);
    expect(component.editor.getText()).toBe('');
    component.disabled = false;
    component.setDisabledState(true);
    expect(component.editor.isEditable).toBe(false);
    component.setDisabledState(false);
    expect(component.editor.isEditable).toBe(true);
  });

  it('supports formatting, undo and redo without submitting the form', () => {
    fixture.detectChanges();
    component.format('bold');
    component.insertText('Statement');
    expect(component.editor.getHTML()).toContain('<strong>Statement</strong>');
    component.format('undo');
    expect(component.editor.getText()).toBe('');
    component.format('redo');
    expect(component.editor.getText()).toBe('Statement');
    expect(
      Array.from(fixture.nativeElement.querySelectorAll('button')).every(
        (button: HTMLButtonElement) => button.type === 'button',
      ),
    ).toBe(true);
  });

  it('preserves an existing embedded image when editing text', () => {
    component.writeValue('<p>Signature</p><img src="data:image/png;base64,aGVsbG8=" alt="Synthetic signature">');
    fixture.detectChanges();
    component.editor.commands.focus('start');
    component.insertText('Customer ');
    expect(component.editor.getHTML()).toContain('data:image/png;base64,aGVsbG8=');
  });
});
