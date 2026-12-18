import { Injectable } from '@angular/core';
import { Resolve, ActivatedRouteSnapshot } from '@angular/router';
import { Observable, of } from 'rxjs';
import { map } from 'rxjs/operators';
import { UsersService } from 'app/users/users.service';

@Injectable()
export class ViewUserResolver implements Resolve<any> {
  constructor(private userService: UsersService) {}
  resolve(route: ActivatedRouteSnapshot): Observable<any> {
    const id = route.paramMap.get('id');
    if (!id || !/^[1-9]\d*$/.test(id)) {
      return of(null);
    }
    return this.userService.getUser(id).pipe(map((user) => (user?.isSelfServiceUser === true ? user : null)));
  }
}
