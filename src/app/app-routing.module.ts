/** Angular Imports */
import { NgModule } from '@angular/core';
import { Routes, RouterModule } from '@angular/router';

// Not Found Component
import { NotFoundComponent } from './not-found/not-found.component';
import { Route } from './core/route/route.service';

/**
 * Fallback to this route when no prior route is matched.
 */
export const lazyFeatureRoutes: Routes = [
  Route.withShell([
    {
      path: 'templates',
      loadChildren: () => import('./templates/templates.module').then((module) => module.TemplatesModule),
    },
  ]),
];

export const fallbackRoutes: Routes = [
  Route.withShell([
    {
      path: '**',
      component: NotFoundComponent,
      data: { title: 'Page not found', breadcrumb: 'Page not found' },
    },
  ]),
];

/**
 * App Routing Module.
 *
 * Configures the fallback route.
 */
@NgModule({
  imports: [RouterModule.forRoot([...lazyFeatureRoutes, ...fallbackRoutes], { useHash: true })],
  exports: [RouterModule],
  providers: [],
})
export class AppRoutingModule {}
