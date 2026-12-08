import { Component, OnDestroy } from '@angular/core';
import { UntypedFormBuilder, UntypedFormControl, UntypedFormGroup, Validators } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { defer, Subject, Subscription } from 'rxjs';
import { finalize, takeUntil, timeout } from 'rxjs/operators';
import { UsersService } from 'app/users/users.service';
import { ClientsService } from 'app/clients/clients.service';
import { confirmPasswordValidator } from 'app/login/reset-password/confirm-password.validator';

@Component({
  selector: 'mifosx-create-user',
  templateUrl: './create-user.component.html',
  styleUrls: ['./create-user.component.scss'],
})
export class CreateUserComponent implements OnDestroy {
  form: UntypedFormGroup;
  editing: boolean;
  unavailable: boolean;
  user: any;
  sourceClient: any;
  offices: any[];
  roles: any[];
  selectedClients: any[];
  clientResults: any[] = [];
  searchText = '';
  searching = false;
  searched = false;
  hasMore = false;
  searchError = '';
  saving = false;
  reviewing = false;
  saveError = '';
  accepted = false;
  successMessage = '';
  private lookup: Subscription;
  private destroyed = new Subject<void>();

  constructor(
    builder: UntypedFormBuilder,
    private route: ActivatedRoute,
    private router: Router,
    private users: UsersService,
    private clients: ClientsService,
  ) {
    const data = route.snapshot.data;
    this.editing = data.editorMode === 'edit';
    this.user = this.editing ? data.user : null;
    this.unavailable = this.editing && this.user?.isSelfServiceUser !== true;
    const setup = data.clientActionData?.selfServiceSetup;
    this.sourceClient =
      !this.editing && Number.isSafeInteger(setup?.client?.id) && setup.client.id > 0 ? setup.client : null;
    const template = setup?.usersTemplate || data.usersTemplate;
    this.offices = template?.allowedOffices || [];
    // Never offer staff/administrator roles as a fallback for customer access.
    this.roles = template?.selfServiceRoles || [];
    this.selectedClients = this.sourceClient ? [this.sourceClient] : [...(this.user?.clients || [])];
    const nameRules = [Validators.required, Validators.maxLength(100), Validators.pattern(/\S/)];
    this.form = builder.group({
      username: [this.user?.username || '', [...nameRules, Validators.pattern(/^\S+$/)]],
      firstname: [this.user?.firstname || this.sourceClient?.firstname || '', nameRules],
      lastname: [this.user?.lastname || this.sourceClient?.lastname || '', nameRules],
      email: [this.user?.email || '', [Validators.email, Validators.maxLength(100)]],
      officeId: [this.user?.officeId || this.sourceClient?.officeId || '', Validators.required],
      roles: [(this.user?.selectedRoles || []).map((role: any) => role.id), Validators.required],
    });
    if (!this.editing) {
      this.form.addControl('password', builder.control('', [Validators.required, Validators.minLength(8)]));
      this.form.addControl('repeatPassword', builder.control('', Validators.required));
      this.form.setValidators(confirmPasswordValidator);
      this.form.addControl('sendPasswordToEmail', builder.control(true));
      this.form
        .get('sendPasswordToEmail')
        .valueChanges.pipe(takeUntil(this.destroyed))
        .subscribe((value) => this.emailDeliveryChanged(value));
      this.emailDeliveryChanged(true);
    }
  }
  emailDeliveryChanged(enabled: boolean) {
    if (enabled) {
      this.form.removeControl('password');
      this.form.removeControl('repeatPassword');
    } else {
      this.form.addControl('password', new UntypedFormControl('', [Validators.required, Validators.minLength(8)]));
      this.form.addControl('repeatPassword', new UntypedFormControl('', Validators.required));
    }
    this.form
      .get('email')
      .setValidators(
        enabled
          ? [Validators.required, Validators.email, Validators.maxLength(100)]
          : [Validators.email, Validators.maxLength(100)],
      );
    this.form.get('email').updateValueAndValidity();
  }
  get valid(): boolean {
    const selectedRoles: number[] = this.form.value.roles || [];
    return (
      !this.unavailable &&
      this.form.valid &&
      this.offices.some((office) => Number(office.id) === Number(this.form.value.officeId)) &&
      this.selectedClients.length > 0 &&
      selectedRoles.length > 0 &&
      selectedRoles.every((id) => this.roles.some((role) => role.id === id))
    );
  }
  get cancelRoute(): any[] {
    if (this.sourceClient) {
      return ['/clients', this.sourceClient.id, 'general'];
    }
    return this.editing && this.user ? ['/self-service/users/view', this.user.id] : ['/self-service/users'];
  }
  toggleRole(id: number, checked: boolean) {
    if (this.reviewing || this.saving || (checked && !this.roles.some((role) => role.id === id))) {
      return;
    }
    const current: number[] = this.form.value.roles;
    this.form.get('roles').setValue(checked ? [...new Set([...current, id])] : current.filter((value) => value !== id));
    this.form.markAsDirty();
  }
  get unavailableRoles(): any[] {
    return (this.user?.selectedRoles || []).filter(
      (role: any) =>
        this.form.value.roles.includes(role.id) && !this.roles.some((available) => available.id === role.id),
    );
  }
  searchChanged(value: string) {
    this.lookup?.unsubscribe();
    this.searchText = value;
    this.clientResults = [];
    this.searched = false;
    this.hasMore = false;
    this.searchError = '';
    this.searching = false;
  }
  searchClients() {
    this.lookup?.unsubscribe();
    const query = this.searchText.trim();
    this.clientResults = [];
    this.searchError = '';
    this.searched = false;
    if (!query) {
      this.searching = false;
      return;
    }
    this.searching = true;
    this.lookup = this.clients
      .findAccountPartyClients(query)
      .pipe(
        timeout(30000),
        takeUntil(this.destroyed),
        finalize(() => (this.searching = false)),
      )
      .subscribe({
        next: (result) => {
          this.clientResults = result.clients;
          this.hasMore = result.hasMore;
          this.searched = true;
        },
        error: () => {
          this.searchError = 'Customer search is unavailable. Try again.';
        },
      });
  }
  addClient(client: any) {
    if (this.reviewing || this.saving || !Number.isSafeInteger(client?.id) || client.id < 1) {
      return;
    }
    if (!this.selectedClients.some((item) => item.id === client.id)) {
      this.selectedClients = [...this.selectedClients, client];
      this.form.markAsDirty();
    }
  }
  removeClient(id: number) {
    if (this.reviewing || this.saving) {
      return;
    }
    this.selectedClients = this.selectedClients.filter((client) => client.id !== id);
    this.form.markAsDirty();
  }
  review() {
    this.form.markAllAsTouched();
    this.saveError = '';
    if (this.valid) {
      this.lookup?.unsubscribe();
      this.reviewing = true;
    }
  }
  submit() {
    if (!this.reviewing || !this.valid || this.saving || this.accepted) {
      return;
    }
    const value = this.form.value;
    const payload: any = {
      username: value.username.trim(),
      firstname: value.firstname.trim(),
      lastname: value.lastname.trim(),
      email: value.email.trim(),
      officeId: Number(value.officeId),
      roles: [...value.roles],
      isSelfServiceUser: true,
      clients: this.selectedClients.map((client) => client.id),
    };
    if (!this.editing) {
      payload.sendPasswordToEmail = value.sendPasswordToEmail;
      if (!value.sendPasswordToEmail) {
        payload.password = value.password;
        payload.repeatPassword = value.repeatPassword;
      }
    }
    this.saving = true;
    this.saveError = '';
    defer(() => (this.editing ? this.users.editUser(String(this.user.id), payload) : this.users.createUser(payload)))
      .pipe(
        timeout(60000),
        takeUntil(this.destroyed),
        finalize(() => (this.saving = false)),
      )
      .subscribe({
        next: (result) => {
          this.accepted = true;
          this.form.get('password')?.reset();
          this.form.get('repeatPassword')?.reset();
          if (result.resourceId) {
            this.router.navigate(['/self-service/users/view', result.resourceId]);
          } else {
            this.successMessage = 'Request accepted for review. Check user administration for its approval status.';
          }
        },
        error: (error) => {
          this.saveError =
            error.name === 'TimeoutError'
              ? 'The request timed out. Check the user directory before retrying.'
              : error.error?.errors
                  ?.map((item: any) => item.defaultUserMessage)
                  .filter(Boolean)
                  .join(' ') ||
                error.error?.defaultUserMessage ||
                'Unable to save this user. Review the details and try again.';
        },
      });
  }
  ngOnDestroy() {
    this.lookup?.unsubscribe();
    this.destroyed.next();
    this.destroyed.complete();
  }
}
