import { Injectable } from '@angular/core';
import { ActivatedRouteSnapshot } from '@angular/router';
import { Observable } from 'rxjs';
import { ClientsService } from '../clients.service';

@Injectable()
export class ClientIdentitiesResolver {
  constructor(private clientsService: ClientsService) {}
  resolve(route: ActivatedRouteSnapshot): Observable<any> {
    return this.clientsService.getClientIdentifiersWithEvidence(route.parent.paramMap.get('clientId'));
  }
}
