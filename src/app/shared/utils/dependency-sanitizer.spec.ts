// Exercise the CommonJS entry used by the documentation tooling.
const DOMPurify: typeof import('dompurify').default = require('dompurify');

describe('Patched documentation sanitizer', () => {
  it('removes executable attributes and script elements while retaining document content', () => {
    const clean = DOMPurify.sanitize('<p>Safe text</p><img src="x" onerror="alert(1)"><script>alert(1)</script>');
    expect(clean).toContain('<p>Safe text</p>');
    expect(clean).not.toContain('onerror');
    expect(clean).not.toContain('<script');
  });

  it('retains diagram SVG while removing script URLs', () => {
    const clean = DOMPurify.sanitize(
      '<svg><text>Diagram</text><a href="javascript:alert(1)"><text>Link</text></a></svg>',
    );
    expect(clean).toContain('<svg>');
    expect(clean).toContain('Diagram');
    expect(clean).not.toContain('javascript:');
  });
});
