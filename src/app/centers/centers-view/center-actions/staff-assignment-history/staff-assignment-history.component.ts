import { Component } from '@angular/core';
import { ActivatedRoute } from '@angular/router';

@Component({
  selector: 'mifosx-staff-assignment-history',
  templateUrl: './staff-assignment-history.component.html',
  styleUrls: ['./staff-assignment-history.component.scss']
})
export class StaffAssignmentHistoryComponent {
  dataObject: any;

  constructor(private route: ActivatedRoute) {
    this.dataObject = {
      report: { name: 'Staff Assignment History', type: 'Bancro' },
      formData: { R_centerid: this.route.snapshot.data.centersActionData.id },
      decimalChoice: 2
    };
  }
}
