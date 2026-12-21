import { ComponentFixture, TestBed } from '@angular/core/testing';
import { TranslateService } from '@ngx-translate/core';
import { SharedModule } from 'app/shared/shared.module';
import { SettingsService } from 'app/settings/settings.service';
import { SharesAccountTermsStepComponent } from './shares-account-terms-step.component';

describe('Share application terms presentation', () => {
  let fixture: ComponentFixture<SharesAccountTermsStepComponent>;
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [SharedModule],
      declarations: [SharesAccountTermsStepComponent],
      providers: [{ provide: SettingsService, useValue: { businessDate: new Date(2026, 11, 4) } }],
      errorOnUnknownElements: true,
      errorOnUnknownProperties: true,
    }).compileComponents();
    const translate = TestBed.inject(TranslateService);
    translate.setTranslation('en-US', require('../../../../assets/translations/en-US.json'));
    translate.use('en-US');
    fixture = TestBed.createComponent(SharesAccountTermsStepComponent);
    fixture.detectChanges();
  });
  it('renders readable price and date labels and permits previous-step navigation', () => {
    const text = fixture.nativeElement.textContent;
    expect(text).toContain('Unit price');
    expect(text).toContain('Application date');
    expect(text).not.toContain('labels.');
    expect(text).not.toContain('{{');
    expect(fixture.nativeElement.querySelector('[matStepperPrevious]').disabled).toBe(false);
  });
});
