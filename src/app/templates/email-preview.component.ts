import { Component, Input, ChangeDetectionStrategy } from '@angular/core';
import { DomSanitizer, SafeHtml } from '@angular/platform-browser';

/** Keep email CSS inside an inert document; never load remote assets or execute template code. */
export function emailPreviewDocument(html: string): string {
  const parsed = new DOMParser().parseFromString(html || '', 'text/html');
  const allowed = new Set([
    'HTML',
    'HEAD',
    'BODY',
    'TITLE',
    'STYLE',
    'DIV',
    'SPAN',
    'P',
    'BR',
    'HR',
    'TABLE',
    'THEAD',
    'TBODY',
    'TFOOT',
    'TR',
    'TD',
    'TH',
    'CAPTION',
    'COLGROUP',
    'COL',
    'H1',
    'H2',
    'H3',
    'H4',
    'H5',
    'H6',
    'B',
    'STRONG',
    'I',
    'EM',
    'U',
    'S',
    'SMALL',
    'SUB',
    'SUP',
    'UL',
    'OL',
    'LI',
    'BLOCKQUOTE',
    'PRE',
    'CODE',
    'A',
    'IMG',
  ]);
  const attributes = new Set([
    'style',
    'class',
    'id',
    'title',
    'alt',
    'width',
    'height',
    'align',
    'valign',
    'bgcolor',
    'border',
    'cellspacing',
    'cellpadding',
    'colspan',
    'rowspan',
    'role',
    'aria-label',
    'dir',
    'lang',
  ]);
  Array.from(parsed.querySelectorAll('*')).forEach((element) => {
    if (!allowed.has(element.tagName)) {
      element.remove();
      return;
    }
    Array.from(element.attributes).forEach((attribute) => {
      const rasterImage =
        element.tagName === 'IMG' &&
        attribute.name === 'src' &&
        /^data:image\/(png|jpeg|gif|webp);base64,[a-z0-9+/=\s]+$/i.test(attribute.value);
      if (!attributes.has(attribute.name) && !rasterImage) {
        element.removeAttribute(attribute.name);
      }
    });
  });
  const styles = Array.from(parsed.head.querySelectorAll('style'))
    .map((style) => style.outerHTML)
    .join('');
  return (
    '<!doctype html><html><head><meta charset="utf-8">' +
    '<meta http-equiv="Content-Security-Policy" content="default-src \'none\'; style-src \'unsafe-inline\'; ' +
    'img-src data:; font-src \'none\'; form-action \'none\'; base-uri \'none\'">' +
    '<meta name="viewport" content="width=device-width, initial-scale=1">' +
    '<style>html,body{margin:0;padding:0;max-width:100%;}body{font-family:Arial,sans-serif;overflow-wrap:anywhere;}' +
    'img{max-width:100%;height:auto;}a{pointer-events:none;}</style>' +
    styles +
    '</head>' +
    parsed.body.outerHTML +
    '</html>'
  );
}

@Component({
  selector: 'mifosx-email-preview',
  template: `<iframe
    title="Email layout preview"
    sandbox=""
    referrerpolicy="no-referrer"
    [srcdoc]="document"
  ></iframe>`,
  styles: [
    ':host{display:block;width:100%;min-width:0;}iframe{display:block;width:100%;height:640px;border:0;background:#f5f4fa;border-radius:12px;}',
  ],
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: false,
})
export class EmailPreviewComponent {
  document: SafeHtml;
  constructor(private sanitizer: DomSanitizer) {}
  @Input() set html(value: string) {
    // Only the inert allowlisted document crosses Angular's style-stripping boundary.
    // Static sandbox has no permissions; CSP also blocks network, frames, scripts and forms.
    this.document = this.sanitizer.bypassSecurityTrustHtml(emailPreviewDocument(value));
  }
}
