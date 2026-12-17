import { HasPermissionDirective } from './has-permission.directive';

describe('Permission-controlled actions', () => {
  function render(credentials: any, permission: string) {
    const view = { clear: jasmine.createSpy('clear'), createEmbeddedView: jasmine.createSpy('render') };
    const directive = new HasPermissionDirective({} as any, view as any, { getCredentials: () => credentials } as any);
    directive.mifosxHasPermission = permission;
    return view;
  }

  it('fails closed without credentials instead of crashing the screen', () => {
    expect(render(null, 'CREATE_CLIENT').createEmbeddedView).not.toHaveBeenCalled();
    expect(render({}, 'READ_CLIENT').createEmbeddedView).not.toHaveBeenCalled();
    expect(render({ permissions: 'ALL_FUNCTIONS' }, 'CREATE_CLIENT').createEmbeddedView).not.toHaveBeenCalled();
  });

  it('shows only explicitly allowed actions for a limited role', () => {
    expect(render({ permissions: ['READ_CLIENT'] }, 'READ_CLIENT').createEmbeddedView).toHaveBeenCalled();
    expect(render({ permissions: ['READ_CLIENT'] }, 'CREATE_CLIENT').createEmbeddedView).not.toHaveBeenCalled();
  });

  it('preserves read-only and administrator permissions', () => {
    expect(render({ permissions: ['ALL_FUNCTIONS_READ'] }, 'READ_CLIENT').createEmbeddedView).toHaveBeenCalled();
    expect(render({ permissions: ['ALL_FUNCTIONS_READ'] }, 'CREATE_CLIENT').createEmbeddedView).not.toHaveBeenCalled();
    expect(render({ permissions: ['ALL_FUNCTIONS'] }, 'CREATE_CLIENT').createEmbeddedView).toHaveBeenCalled();
  });
});
