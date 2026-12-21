/*
 * Prepare environment for unit tests.
 * This file is required by karma.conf.js and loads recursively all the .spec and framework files.
 */

import 'zone.js/testing';
import { getTestBed, TestBed } from '@angular/core/testing';
import { CdkStepper } from '@angular/cdk/stepper';
import { EventEmitter, QueryList, provideZoneChangeDetection } from '@angular/core';
import { DatePipe, DecimalPipe } from '@angular/common';
import { provideHttpClientTesting } from '@angular/common/http/testing';
import { FormsModule, ReactiveFormsModule, FormBuilder, UntypedFormBuilder } from '@angular/forms';
import { NoopAnimationsModule } from '@angular/platform-browser/animations';
import { RouterTestingModule } from '@angular/router/testing';
import { MatDialogRef, MAT_DIALOG_DATA } from '@angular/material/dialog';
import { TranslateModule } from '@ngx-translate/core';
import { of } from 'rxjs';
import { MaterialModule } from './app/shared/material.module';
import { IconsModule } from './app/shared/icons.module';
import { PipesModule } from './app/pipes/pipes.module';
import { AccountsFilterPipe } from './app/pipes/accounts-filter.pipe';
import { AuthenticationService } from './app/core/authentication/authentication.service';
import { AuthenticationInterceptor } from './app/core/authentication/authentication.interceptor';
import { ProgressBarService } from './app/core/progress-bar/progress-bar.service';
import { BrowserDynamicTestingModule, platformBrowserDynamicTesting } from '@angular/platform-browser-dynamic/testing';
import { provideHttpClient, withInterceptorsFromDi, withXhr } from '@angular/common/http';

// First, initialize the Angular testing environment.
getTestBed().initTestEnvironment(BrowserDynamicTestingModule, platformBrowserDynamicTesting());
// Supply the application's normal framework dependencies to isolated component fixtures.
// Individual suites can override providers/data; templates and lifecycle hooks still execute.
beforeEach(() => {
  TestBed.configureTestingModule({
    imports: [
      FormsModule,
      ReactiveFormsModule,
      RouterTestingModule,
      NoopAnimationsModule,
      MaterialModule,
      IconsModule,
      PipesModule,
      TranslateModule.forRoot(),
    ],
    providers: [
      provideZoneChangeDetection(),
      DatePipe,
      DecimalPipe,
      FormBuilder,
      UntypedFormBuilder,
      AccountsFilterPipe,
      AuthenticationService,
      AuthenticationInterceptor,
      ProgressBarService,
      {
        provide: CdkStepper,
        useFactory: () => ({
          next: jasmine.createSpy('stepper.next'),
          previous: jasmine.createSpy('stepper.previous'),
          selectedIndex: 0,
          steps: new QueryList(),
          selectionChange: new EventEmitter(),
        }),
      },
      { provide: MAT_DIALOG_DATA, useFactory: () => ({}) },
      {
        provide: MatDialogRef,
        useFactory: () => ({
          close: jasmine.createSpy('dialog.close'),
          updateSize: jasmine.createSpy('dialog.updateSize'),
          afterClosed: () => of(undefined),
        }),
      },
      provideHttpClient(withXhr(), withInterceptorsFromDi()),
      provideHttpClientTesting(),
    ],
  });
});
