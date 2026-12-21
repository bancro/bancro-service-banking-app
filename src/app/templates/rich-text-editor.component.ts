import {
  OnInit,
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  forwardRef,
  Input,
  OnDestroy,
  ViewChild,
  ViewEncapsulation,
} from '@angular/core';
import { ControlValueAccessor, NG_VALUE_ACCESSOR } from '@angular/forms';
import { Editor } from '@tiptap/core';
import StarterKit from '@tiptap/starter-kit';
import { TableKit } from '@tiptap/extension-table';
import Image from '@tiptap/extension-image';

@Component({
  selector: 'mifosx-rich-text-editor',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.Eager,
  encapsulation: ViewEncapsulation.None,
  templateUrl: './rich-text-editor.component.html',
  styleUrls: ['./rich-text-editor.component.scss'],
  providers: [{ provide: NG_VALUE_ACCESSOR, useExisting: forwardRef(() => RichTextEditorComponent), multi: true }],
})
export class RichTextEditorComponent implements OnInit, OnDestroy, ControlValueAccessor {
  @ViewChild('content', { static: true }) content: ElementRef<HTMLElement>;
  editor: Editor;
  linkOpen = false;
  linkUrl = '';
  linkError = '';
  private initialValue = '';
  private inputDisabled = false;
  private formDisabled = false;
  private onChange: (value: string) => void = () => {};
  private onTouched: () => void = () => {};
  @Input() set disabled(value: boolean) {
    this.inputDisabled = !!value;
    this.editor?.setEditable(!this.disabled);
  }
  get disabled(): boolean {
    return this.inputDisabled || this.formDisabled;
  }

  ngOnInit(): void {
    this.editor = new Editor({
      element: this.content.nativeElement,
      extensions: [
        StarterKit.configure({ link: { openOnClick: false } }),
        TableKit,
        Image.configure({ allowBase64: true }),
      ],
      content: this.initialValue,
      editable: !this.disabled,
      editorProps: { attributes: { role: 'textbox', 'aria-label': 'Document content', 'aria-multiline': 'true' } },
      onUpdate: ({ editor }) => {
        this.initialValue = editor.getHTML();
        this.onChange(this.initialValue);
      },
      onBlur: () => this.onTouched(),
    });
  }
  writeValue(value: string | null): void {
    this.initialValue = value || '';
    this.editor?.commands.setContent(this.initialValue, { emitUpdate: false });
  }
  registerOnChange(fn: (value: string) => void): void {
    this.onChange = fn;
  }
  registerOnTouched(fn: () => void): void {
    this.onTouched = fn;
  }
  setDisabledState(disabled: boolean): void {
    this.formDisabled = disabled;
    this.editor?.setEditable(!this.disabled);
  }
  insertText(text: string): void {
    if (!this.disabled && this.editor) {
      this.editor.chain().focus().insertContent({ type: 'text', text }).run();
    }
  }
  heading(event: Event): void {
    if (this.disabled) {
      return;
    }
    const level = Number((event.target as HTMLSelectElement).value);
    if (level === 0) {
      this.editor.chain().focus().setParagraph().run();
    } else {
      this.editor
        .chain()
        .focus()
        .setHeading({ level: level as 1 | 2 | 3 })
        .run();
    }
  }
  format(action: string): void {
    if (this.disabled || !this.editor) {
      return;
    }
    const chain = this.editor.chain().focus();
    switch (action) {
      case 'bold':
        chain.toggleBold().run();
        break;
      case 'italic':
        chain.toggleItalic().run();
        break;
      case 'bullet':
        chain.toggleBulletList().run();
        break;
      case 'number':
        chain.toggleOrderedList().run();
        break;
      case 'quote':
        chain.toggleBlockquote().run();
        break;
      case 'table':
        chain.insertTable({ rows: 3, cols: 3, withHeaderRow: true }).run();
        break;
      case 'row':
        chain.addRowAfter().run();
        break;
      case 'column':
        chain.addColumnAfter().run();
        break;
      case 'deleteTable':
        chain.deleteTable().run();
        break;
      case 'undo':
        chain.undo().run();
        break;
      case 'redo':
        chain.redo().run();
        break;
    }
  }
  openLink(): void {
    this.linkUrl = this.editor?.getAttributes('link').href || '';
    this.linkError = '';
    this.linkOpen = true;
  }
  updateLink(event: Event): void {
    this.linkUrl = (event.target as HTMLInputElement).value;
  }
  applyLink(): void {
    if (this.disabled) {
      return;
    }
    const href = this.linkUrl.trim();
    if (href && !/^(https?:\/\/|mailto:|tel:|\/(?!\/)|#)/i.test(href)) {
      this.linkError = 'Use an https://, http://, mailto:, tel:, or local link.';
      return;
    }
    const chain = this.editor.chain().focus().extendMarkRange('link');
    if (href) {
      chain.setLink({ href }).run();
    } else {
      chain.unsetLink().run();
    }
    this.linkOpen = false;
  }
  ngOnDestroy(): void {
    this.editor?.destroy();
  }
}
