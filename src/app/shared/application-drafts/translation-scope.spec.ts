import { createNgModule, Injector } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { TranslateService } from '@ngx-translate/core';
import { SharedModule } from '../shared.module';

describe('Lazy feature translations', () => {
  it('uses the root translation service and loaded labels in a feature importing SharedModule', () => {
    const root = TestBed.inject(TranslateService);
    root.setTranslation('en-US', { labels: { inputs: { DETAILS: 'Details' } } });
    root.use('en-US');
    const feature = createNgModule(SharedModule, TestBed.inject(Injector));
    try {
      const child = feature.injector.get(TranslateService);
      expect(child).toBe(root);
      expect(child.instant('labels.inputs.DETAILS')).toBe('Details');
    } finally {
      feature.destroy();
    }
  });
});
