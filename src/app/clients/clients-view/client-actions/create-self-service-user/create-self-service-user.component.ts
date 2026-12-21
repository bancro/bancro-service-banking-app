import { Component, ChangeDetectionStrategy } from '@angular/core';
import { UntypedFormBuilder } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { ClientsService } from 'app/clients/clients.service';
import { UsersService } from 'app/users/users.service';
import { CreateUserComponent } from 'app/self-service/users/create-user/create-user.component';

/** Customer actions use the same validated access editor as user management. */
@Component({
  selector: 'mifosx-create-self-service-user',
  templateUrl: '../../../../self-service/users/create-user/create-user.component.html',
  styleUrls: ['../../../../self-service/users/create-user/create-user.component.scss'],
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: false,
})
export class CreateSelfServiceUserComponent extends CreateUserComponent {
  constructor(
    builder: UntypedFormBuilder,
    route: ActivatedRoute,
    router: Router,
    users: UsersService,
    clients: ClientsService,
  ) {
    super(builder, route, router, users, clients);
  }
}
