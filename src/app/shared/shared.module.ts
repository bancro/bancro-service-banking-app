import { AmountInputDirective } from './amount-input/amount-input.directive';
import { ApplicationDraftsComponent } from './application-drafts/application-drafts.component';
import { AccountSelectComponent, AccountOptionComponent } from './account-select/account-select.component';
import { OverlayModule } from '@angular/cdk/overlay';
import { GlAccountSelectComponent } from './gl-account-select/gl-account-select.component';
import { AccountLookupComponent } from './account-lookup/account-lookup.component';
import { NativeDateDirective } from './native-date/native-date.directive';
import { BancroReportTableComponent } from '../reports/run-report/bancro-table/bancro-table.component';
import { RecordDataFormsComponent } from './record-data-forms/record-data-forms.component';
import { PaginationComponent } from './pagination/pagination.component';
/** Angular Imports */
import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormsModule } from '@angular/forms';
import { RouterModule } from '@angular/router';

/** Custom Components */
import { FormfieldComponent } from './form-dialog/formfield/formfield.component';
import { FormDialogComponent } from './form-dialog/form-dialog.component';
import { DeleteDialogComponent } from './delete-dialog/delete-dialog.component';
import { CancelDialogComponent } from './cancel-dialog/cancel-dialog.component';
import { FileUploadComponent } from './file-upload/file-upload.component';
import { FooterComponent } from './footer/footer.component';
import { LanguageSelectorComponent } from './language-selector/language-selector.component';
import { ThemePickerComponent } from './theme-picker/theme-picker.component';
import { ChangePasswordDialogComponent } from './change-password-dialog/change-password-dialog.component';
import { EnableDialogComponent } from './enable-dialog/enable-dialog.component';
import { DisableDialogComponent } from './disable-dialog/disable-dialog.component';
import { ConfirmationDialogComponent } from './confirmation-dialog/confirmation-dialog.component';
import { ErrorDialogComponent } from './error-dialog/error-dialog.component';
import { NotificationsTrayComponent } from './notifications-tray/notifications-tray.component';
import { SearchToolComponent } from './search-tool/search-tool.component';
import { KeyboardShortcutsDialogComponent } from './keyboard-shortcuts-dialog/keyboard-shortcuts-dialog.component';
import { ServerSelectorComponent } from './server-selector/server-selector.component';
import { TenantSelectorComponent } from './tenant-selector/tenant-selector.component';

/** Custom Modules */
import { IconsModule } from './icons.module';
import { MaterialModule } from './material.module';
import { TranslateModule } from '@ngx-translate/core';
import { ExternalIdentifierComponent } from './external-identifier/external-identifier.component';
import { PipesModule } from 'app/pipes/pipes.module';
import { EntityNotesTabComponent } from './tabs/entity-notes-tab/entity-notes-tab.component';
import { EntityDocumentsTabComponent } from './tabs/entity-documents-tab/entity-documents-tab.component';
import { DirectivesModule } from 'app/directives/directives.module';
import { EntityDatatableTabComponent } from './tabs/entity-datatable-tab/entity-datatable-tab.component';
import { DatatableSingleRowComponent } from './tabs/entity-datatable-tab/datatable-single-row/datatable-single-row.component';
import { DatatableMultiRowComponent } from './tabs/entity-datatable-tab/datatable-multi-row/datatable-multi-row.component';
import { SvgIconComponent } from './svg-icon/svg-icon.component';
import { NgxMatDatetimePickerModule, NgxMatNativeDateModule } from '@angular-material-components/datetime-picker';
import { ViewJournalEntryComponent } from './accounting/view-journal-entry/view-journal-entry.component';
import { ViewJournalEntryTransactionComponent } from './accounting/view-journal-entry-transaction/view-journal-entry-transaction.component';
import { AccountNumberComponent } from './account-number/account-number.component';
import { EntityNameComponent } from './entity-name/entity-name.component';
import { TransactionPaymentDetailComponent } from './transaction-payment-detail/transaction-payment-detail.component';
import { StepperButtonsComponent } from './steppers/stepper-buttons/stepper-buttons.component';

// svgs
import { HomeSvgComponent } from 'assets/images/svgs/home/home.component';
import { DashboardSvgComponent } from 'assets/images/svgs/dashboard/dashboard.component';
import { CenterSvgComponent } from 'assets/images/svgs/center/center.component';
import { ClientSvgComponent } from 'assets/images/svgs/client/client.component';
import { GroupsSvgComponent } from 'assets/images/svgs/groups/groups.component';
import { AccountingSvgComponent } from 'assets/images/svgs/accounting/accounting.component';
import { AdminSvgComponent } from 'assets/images/svgs/admin/admin.component';
import { SelfServiceSvgComponent } from 'assets/images/svgs/self-service/self-service.component';
import { ReportSvgComponent } from 'assets/images/svgs/report/report.component';
import { SettingsSvgComponent } from 'assets/images/svgs/settings/settings.component';
import { PlusSvgComponent } from 'assets/images/svgs/plus/plus.component';
import { MinusSvgComponent } from 'assets/images/svgs/minus/minus.component';
import { DataImportSvgComponent } from 'assets/images/svgs/data-imports/data-import.component';

/**
 * Shared Module
 *
 * Modules and components that are shared throughout the application should be here.
 */
@NgModule({
  imports: [
    OverlayModule,
    CommonModule,
    RouterModule,
    IconsModule,
    MaterialModule,
    FormsModule,
    ReactiveFormsModule,
    TranslateModule,
    PipesModule,
    DirectivesModule,
    NgxMatDatetimePickerModule,
    NgxMatNativeDateModule,
  ],
  declarations: [
    ApplicationDraftsComponent,
    AmountInputDirective,
    AccountSelectComponent,
    AccountOptionComponent,
    NativeDateDirective,
    AccountLookupComponent,
    GlAccountSelectComponent,
    PaginationComponent,
    BancroReportTableComponent,
    RecordDataFormsComponent,
    FormfieldComponent,
    FormDialogComponent,
    DeleteDialogComponent,
    CancelDialogComponent,
    FileUploadComponent,
    FooterComponent,
    LanguageSelectorComponent,
    ThemePickerComponent,
    ChangePasswordDialogComponent,
    EnableDialogComponent,
    DisableDialogComponent,
    ConfirmationDialogComponent,
    KeyboardShortcutsDialogComponent,
    ErrorDialogComponent,
    NotificationsTrayComponent,
    SearchToolComponent,
    ServerSelectorComponent,
    TenantSelectorComponent,
    ExternalIdentifierComponent,
    EntityNotesTabComponent,
    EntityDocumentsTabComponent,
    EntityDatatableTabComponent,
    DatatableSingleRowComponent,
    DatatableMultiRowComponent,
    SvgIconComponent,
    ViewJournalEntryComponent,
    ViewJournalEntryTransactionComponent,
    AccountNumberComponent,
    EntityNameComponent,
    TransactionPaymentDetailComponent,
    StepperButtonsComponent,
    HomeSvgComponent,
    DashboardSvgComponent,
    CenterSvgComponent,
    ClientSvgComponent,
    GroupsSvgComponent,
    AccountingSvgComponent,
    AdminSvgComponent,
    SelfServiceSvgComponent,
    ReportSvgComponent,
    SettingsSvgComponent,
    PlusSvgComponent,
    MinusSvgComponent,
    DataImportSvgComponent,
  ],
  exports: [
    ApplicationDraftsComponent,
    AmountInputDirective,
    AccountSelectComponent,
    AccountOptionComponent,
    NativeDateDirective,
    AccountLookupComponent,
    GlAccountSelectComponent,
    PaginationComponent,
    DirectivesModule,
    BancroReportTableComponent,
    RecordDataFormsComponent,
    FileUploadComponent,
    FooterComponent,
    LanguageSelectorComponent,
    ServerSelectorComponent,
    ThemePickerComponent,
    NotificationsTrayComponent,
    SearchToolComponent,
    ErrorDialogComponent,
    CommonModule,
    IconsModule,
    MaterialModule,
    FormsModule,
    ReactiveFormsModule,
    TranslateModule,
    TenantSelectorComponent,
    ExternalIdentifierComponent,
    AccountNumberComponent,
    EntityNotesTabComponent,
    EntityDocumentsTabComponent,
    EntityDatatableTabComponent,
    ViewJournalEntryComponent,
    ViewJournalEntryTransactionComponent,
    SvgIconComponent,
    EntityNameComponent,
    TransactionPaymentDetailComponent,
    StepperButtonsComponent,
    HomeSvgComponent,
    DashboardSvgComponent,
    CenterSvgComponent,
    ClientSvgComponent,
    GroupsSvgComponent,
    AccountingSvgComponent,
    AdminSvgComponent,
    SelfServiceSvgComponent,
    ReportSvgComponent,
    SettingsSvgComponent,
    PlusSvgComponent,
    MinusSvgComponent,
    DataImportSvgComponent,
  ],
})
export class SharedModule {}
