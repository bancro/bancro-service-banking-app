import { CustomerTiersComponent } from './customer-tiers/customer-tiers.component';
import { PaymentPoliciesComponent } from './payment-policies/payment-policies.component';
import { ScheduledPaymentsComponent } from './scheduled-payments/scheduled-payments.component';
import { OnboardingTermsComponent } from './onboarding-terms/onboarding-terms.component';
import { CustomerKycComponent } from './customer-kyc/customer-kyc.component';
import { TierPoliciesComponent } from './tier-policies/tier-policies.component';
import { InternalRefundsComponent } from './internal-refunds/internal-refunds.component';
import { OnboardingReviewsComponent } from './onboarding-reviews/onboarding-reviews.component';
/** Angular Imports */
import { NgModule } from '@angular/core';

/** Custom Modules */
import { SharedModule } from '../shared/shared.module';
import { SelfServiceRoutingModule } from './self-service-routing.module';

/** Custom Components */
import { SelfServiceComponent } from './self-service.component';
import { UsersComponent } from './users/users.component';
import { CreateUserComponent } from './users/create-user/create-user.component';
import { ViewUserComponent } from './users/view-user/view-user.component';
import { EditUserComponent } from './users/edit-user/edit-user.component';
import { AppConfigurationComponent } from './app-configuration/app-configuration.component';
import { TaskManagementComponent } from './task-management/task-management.component';
import { AccountApplicationsComponent } from './account-applications/account-applications.component';

/**
 * Self Service Module
 *
 * All components related to self service admin portal functions should be declared here.
 */
@NgModule({
  imports: [
    SharedModule,
    SelfServiceRoutingModule
  ],
  declarations: [
    SelfServiceComponent,
    CustomerKycComponent,
    CustomerTiersComponent,
    ScheduledPaymentsComponent,
    PaymentPoliciesComponent,
    UsersComponent,
    CreateUserComponent,
    ViewUserComponent,
    EditUserComponent,
    AppConfigurationComponent,
    TaskManagementComponent,
    OnboardingReviewsComponent,
    TierPoliciesComponent,
    OnboardingTermsComponent,
    InternalRefundsComponent,
    AccountApplicationsComponent
  ]
})
export class SelfServiceModule { }
