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
import { Routes, RouterModule } from '@angular/router';

/** Routing Imports */
import { Route } from '../core/route/route.service';

/** Translation Imports */
import { extract } from '../core/i18n/i18n.service';

/** Custom Components */
import { SelfServiceComponent } from './self-service.component';
import { UsersComponent } from './users/users.component';
import { CreateUserComponent } from './users/create-user/create-user.component';
import { ViewUserComponent } from './users/view-user/view-user.component';
import { EditUserComponent } from './users/edit-user/edit-user.component';
import { AppConfigurationComponent } from './app-configuration/app-configuration.component';
import { TaskManagementComponent } from './task-management/task-management.component';
import { AccountApplicationsComponent } from './account-applications/account-applications.component';

/** Custom Resolvers */
import { ViewUserResolver } from './users/view-user/view-user.resolver';
import { UsersTemplateResolver } from 'app/users/users-template.resolver';
import { UsersResolver } from 'app/users/users.resolver';
import { DataImportComponent } from 'app/data-import/data-import.component';

/** Self Service Admin Portal Routes */
const routes: Routes = [
  Route.withShell([
    {
      path: 'self-service',
      component: SelfServiceComponent,
      data: { title: extract('Self Service'), breadcrumb: 'Self Service', addBreadcrumbLink: false },
      children: [
        {
          path: 'payment-policies',
          component: PaymentPoliciesComponent,
          data: { title: extract('Mobile payment policies'), breadcrumb: 'Mobile payment policies' },
        },
        {
          path: 'scheduled-payments',
          component: ScheduledPaymentsComponent,
          data: { title: extract('Scheduled payments'), breadcrumb: 'Scheduled payments' },
        },
        {
          path: 'customer-tiers',
          component: CustomerTiersComponent,
          data: { title: extract('Customer tiers'), breadcrumb: 'Customer tiers' },
        },
        {
          path: 'customer-kyc',
          component: CustomerKycComponent,
          data: { title: extract('Customer KYC'), breadcrumb: 'Customer KYC' },
        },
        {
          path: 'users',
          data: { title: extract('Self Service Users'), breadcrumb: 'Users' },
          children: [
            {
              path: '',
              component: UsersComponent,
              resolve: {
                users: UsersResolver,
              },
            },
            {
              path: 'create',
              component: CreateUserComponent,
              data: { title: extract('Create Self Service User'), breadcrumb: 'Create' },
              resolve: {
                usersTemplate: UsersTemplateResolver,
              },
            },
            {
              path: 'view/:id',
              data: { title: extract('View Self Service User'), routeResolveBreadcrumb: ['user', 'username'] },
              resolve: {
                user: ViewUserResolver,
              },
              children: [
                {
                  path: '',
                  component: ViewUserComponent,
                },
                {
                  path: 'edit',
                  component: EditUserComponent,
                  data: {
                    title: extract('Edit Self Service User'),
                    breadcrumb: 'Edit',
                    routeResolveBreadcrumb: false,
                    editorMode: 'edit',
                  },
                  resolve: { usersTemplate: UsersTemplateResolver },
                },
              ],
            },
          ],
        },
        {
          path: 'app-configuration',
          component: AppConfigurationComponent,
          data: { title: extract('Self Service App Configuration'), breadcrumb: 'App Configuration' },
        },
        {
          path: 'task-management',
          component: TaskManagementComponent,
          data: { title: extract('Self Service Task Management'), breadcrumb: 'Task Management' },
        },
        {
          path: 'onboarding-reviews',
          component: OnboardingReviewsComponent,
          data: { title: extract('Digital Onboarding'), breadcrumb: 'Digital Onboarding' },
        },
        {
          path: 'onboarding-terms',
          component: OnboardingTermsComponent,
          data: { title: extract('Onboarding Terms'), breadcrumb: 'Onboarding Terms' },
        },
        {
          path: 'tier-policies',
          component: TierPoliciesComponent,
          data: { title: extract('Tier Policies'), breadcrumb: 'Tier Policies' },
        },
        {
          path: 'internal-refunds',
          component: InternalRefundsComponent,
          data: { title: extract('Transfer Refunds'), breadcrumb: 'Transfer Refunds' },
        },
        {
          path: 'account-applications',
          component: AccountApplicationsComponent,
          data: { title: extract('Account Applications'), breadcrumb: 'Account Applications' },
        },
        {
          path: 'data-import',
          component: DataImportComponent,
          data: { title: extract('Imports'), breadcrumb: 'Data Import', routeParamBreadcrumb: false },
        },
      ],
    },
  ]),
];

/**
 * Self Service Routing Module
 *
 * Configures the self service admin portal routes.
 */
@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule],
  providers: [ViewUserResolver, UsersTemplateResolver],
})
export class SelfServiceRoutingModule {}
