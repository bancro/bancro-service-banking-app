import { JointSignatoryComponent } from './joint-signatory/joint-signatory.component';
/** Angular Imports */
import { NgModule } from '@angular/core';
import { Routes, RouterModule } from '@angular/router';

/** Transalation Imports */
import { extract } from '../core/i18n/i18n.service';

/** Custom Components */
import { LoginComponent } from './login.component';

/** Login Routes */
const routes: Routes = [
  {
    path: 'joint-withdrawals/:requestId/approve',
    component: JointSignatoryComponent,
    data: { title: 'Joint withdrawal approval' },
  },
  {
    path: 'login',
    component: LoginComponent,
    data: { title: extract('Login') },
  },
];

/**
 * Login Routing Module
 *
 * Configures the login routes.
 */
@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule],
  providers: [],
})
export class LoginRoutingModule {}
