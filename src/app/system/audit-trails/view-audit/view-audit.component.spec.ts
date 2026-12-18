import { CommonModule } from '@angular/common';
import { NO_ERRORS_SCHEMA } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { ActivatedRoute } from '@angular/router';
import { RouterTestingModule } from '@angular/router/testing';
import { BehaviorSubject } from 'rxjs';
import { ViewAuditComponent } from './view-audit.component';
describe('Native audit record', () => {
  let route: BehaviorSubject<any>;
  beforeEach(async () => {
    route = new BehaviorSubject({
      auditTrail: { id: 7, maker: 'synthetic', processingResult: 'Processed', commandAsJson: '{}' },
    });
    await TestBed.configureTestingModule({
      imports: [CommonModule, RouterTestingModule],
      declarations: [ViewAuditComponent],
      schemas: [NO_ERRORS_SCHEMA],
      providers: [{ provide: ActivatedRoute, useValue: { data: route } }],
    }).compileComponents();
  });
  it('renders a native summary and handles a malformed command without crashing', () => {
    route.next({ auditTrail: { id: 7, maker: 'synthetic', commandAsJson: 'invalid' } });
    const fixture = TestBed.createComponent(ViewAuditComponent);
    fixture.detectChanges();
    expect(fixture.nativeElement.textContent).toContain('synthetic');
    expect(fixture.nativeElement.querySelector('[role="alert"]').textContent).toContain('cannot be displayed');
    expect(fixture.nativeElement.querySelectorAll('mat-card').length).toBe(0);
  });
  it('hides nested credentials and renders command text without interpreting HTML', () => {
    route.next({
      auditTrail: {
        id: 7,
        commandAsJson: JSON.stringify({
          password: 'do-not-show',
          options: { apiKey: 'hidden-key', nested: [{ token: 'hidden-token' }] },
          note: '<img src=x onerror=alert(1)>',
        }),
      },
    });
    const fixture = TestBed.createComponent(ViewAuditComponent);
    fixture.detectChanges();
    const text = fixture.nativeElement.textContent;
    expect(text).not.toContain('do-not-show');
    expect(text).not.toContain('hidden-key');
    expect(text).not.toContain('hidden-token');
    expect(text).toContain('[Hidden]');
    expect(text).toContain('<img src=x');
    expect(fixture.nativeElement.querySelector('img')).toBeNull();
  });
  it('updates on route changes and stops listening after leaving', () => {
    const fixture = TestBed.createComponent(ViewAuditComponent);
    fixture.detectChanges();
    route.next({ auditTrail: { id: 8, commandAsJson: '{"value":42}' } });
    fixture.detectChanges();
    expect(fixture.componentInstance.entries).toEqual([{ name: 'value', value: '42' }]);
    fixture.destroy();
    route.next({ auditTrail: { id: 9, commandAsJson: '{}' } });
    expect(fixture.componentInstance.audit.id).toBe(8);
  });
});
