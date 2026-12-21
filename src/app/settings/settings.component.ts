import { Component, OnDestroy, OnInit, ChangeDetectionStrategy } from '@angular/core';
import { UntypedFormControl } from '@angular/forms';
import { Subject } from 'rxjs';
import { takeUntil } from 'rxjs/operators';
import { SettingsService } from './settings.service';

@Component({
  selector: 'mifosx-settings',
  templateUrl: './settings.component.html',
  styleUrls: ['./settings.component.scss'],
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: false,
})
export class SettingsComponent implements OnInit, OnDestroy {
  readonly languages = [{ name: 'English', code: 'en' }];
  readonly dateFormats = [
    'dd MMMM yyyy',
    'dd/MMMM/yyyy',
    'dd-MMMM-yyyy',
    'dd-MM-yy',
    'MMMM-dd-yyyy',
    'MMMM dd yyyy',
    'MMMM/dd/yyyy',
    'MM-dd-yy',
    'yyyy-MM-dd',
  ];
  readonly decimals = ['0', '1', '2', '3', '4', '5', '6', '7', '8'];
  readonly previewDate = new Date();
  readonly language = new UntypedFormControl('');
  readonly dateFormat = new UntypedFormControl('dd MMMM yyyy');
  readonly decimalsToDisplay = new UntypedFormControl('2');
  saved = false;
  saveError = '';
  private readonly destroyed = new Subject<void>();

  constructor(private settingsService: SettingsService) {}

  ngOnInit() {
    this.language.patchValue(this.settingsService.language);
    const format = this.settingsService.dateFormat;
    this.dateFormat.patchValue(this.dateFormats.includes(format) ? format : 'dd MMMM yyyy');
    const decimal = this.settingsService.decimals;
    this.decimalsToDisplay.patchValue(this.decimals.includes(decimal) ? decimal : '2');
    this.language.valueChanges
      .pipe(takeUntil(this.destroyed))
      .subscribe((value) => this.persist(() => this.settingsService.setLanguage(value)));
    this.dateFormat.valueChanges
      .pipe(takeUntil(this.destroyed))
      .subscribe((value) => this.persist(() => this.settingsService.setDateFormat(value)));
    this.decimalsToDisplay.valueChanges
      .pipe(takeUntil(this.destroyed))
      .subscribe((value) => this.persist(() => this.settingsService.setDecimalToDisplay(value)));
  }

  private persist(save: () => void) {
    try {
      save();
      this.saved = true;
      this.saveError = '';
    } catch {
      this.saved = false;
      this.saveError = 'Could not save. Allow browser storage and try again.';
    }
  }

  compareOptions(first: any, second: any) {
    return first && second && first.code === second.code;
  }

  ngOnDestroy() {
    this.destroyed.next();
    this.destroyed.complete();
  }
}
