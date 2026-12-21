import { paymentRoutes } from './payments-routing.module';
import { PaymentsComponent } from './payments.component';
import { ShellComponent } from '../core/shell/shell.component';
import { AuthenticationGuard } from '../core/authentication/authentication.guard';

describe('Payment workspace navigation', () => {
  it('keeps payment requests inside the authenticated banking shell', () => {
    const parent = paymentRoutes.find((route) => route.children?.some((child) => child.path === 'payments'));
    expect(parent.component).toBe(ShellComponent);
    expect(parent.canActivate).toContain(AuthenticationGuard);
    expect(parent.children.find((route) => route.path === 'payments').component).toBe(PaymentsComponent);
  });
});
