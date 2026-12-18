import { Component } from '@angular/core';
import { CreateUserComponent } from '../create-user/create-user.component';

@Component({
  selector: 'mifosx-edit-user',
  templateUrl: '../create-user/create-user.component.html',
  styleUrls: ['../create-user/create-user.component.scss'],
})
export class EditUserComponent extends CreateUserComponent {}
