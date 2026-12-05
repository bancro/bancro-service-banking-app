import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { PaymentsComponent } from './payments.component';
import { Route } from '../core/route/route.service';
export const paymentRoutes: Routes = [
  Route.withShell([
    { path: 'payments', component: PaymentsComponent, data: { title: 'Payments', breadcrumb: 'Payments' } },
  ]),
];
@NgModule({ imports: [RouterModule.forChild(paymentRoutes)], exports: [RouterModule] })
export class PaymentsRoutingModule {}
