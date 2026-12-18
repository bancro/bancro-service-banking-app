import { TestBed } from '@angular/core/testing';
import { EmailPreviewComponent, emailPreviewDocument } from './email-preview.component';

describe('Isolated email layout preview', () => {
  it('preserves inline email dimensions, colours and placeholder content', () => {
    const doc = new DOMParser().parseFromString(
      emailPreviewDocument(
        '<table style="max-width:600px;background:#7438dc" cellpadding="24"><tr><td>{{username}}</td></tr></table>',
      ),
      'text/html',
    );
    expect(doc.querySelector('table').style.maxWidth).toBe('600px');
    expect(doc.querySelector('table').getAttribute('cellpadding')).toBe('24');
    expect(doc.body.textContent).toContain('{{username}}');
  });
  it('removes active content, navigation, tracking and document policy overrides', () => {
    const doc = new DOMParser().parseFromString(
      emailPreviewDocument(
        '<meta http-equiv="refresh" content="0;url=https://invalid.test">' +
          '<script>top.location="https://invalid.test"</script><iframe src="https://invalid.test"></iframe>' +
          '<form action="https://invalid.test"><input name="secret"></form><svg onload="alert(1)"></svg>' +
          '<a href="javascript:alert(1)" onclick="alert(1)">Safe label</a>' +
          '<img src="https://invalid.test/track" srcset="https://invalid.test/track2" onerror="alert(1)">',
      ),
      'text/html',
    );
    expect(doc.querySelectorAll('script,iframe,form,input,svg,[href],[onclick],[onerror],[srcset]').length).toBe(0);
    expect(doc.querySelector('img').hasAttribute('src')).toBe(false);
    expect(doc.querySelectorAll('meta[http-equiv]').length).toBe(1);
    expect(doc.querySelector('meta[http-equiv]').getAttribute('content')).toContain('default-src \'none\'');
    expect(doc.body.textContent).toContain('Safe label');
  });
  it('allows embedded raster images and rejects SVG data', () => {
    const doc = new DOMParser().parseFromString(
      emailPreviewDocument('<img src="data:image/png;base64,YWJj"><img src="data:image/svg+xml;base64,YWJj">'),
      'text/html',
    );
    expect(doc.querySelectorAll('img[src]').length).toBe(1);
  });
  it('renders in a sandbox with no script or same-origin grants', async () => {
    await TestBed.configureTestingModule({ declarations: [EmailPreviewComponent] }).compileComponents();
    const fixture = TestBed.createComponent(EmailPreviewComponent);
    fixture.componentInstance.html = '<p style="color:purple">Welcome</p>';
    fixture.detectChanges();
    const frame: HTMLIFrameElement = fixture.nativeElement.querySelector('iframe');
    expect(frame.getAttribute('sandbox')).toBe('');
    expect(frame.getAttribute('referrerpolicy')).toBe('no-referrer');
    expect(frame.srcdoc).toContain('color:purple');
    fixture.destroy();
  });
});
