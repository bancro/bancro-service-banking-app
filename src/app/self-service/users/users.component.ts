import { Component, OnInit, ViewChild, ChangeDetectionStrategy } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { MatPaginator } from '@angular/material/paginator';
import { MatSort } from '@angular/material/sort';
import { MatTableDataSource } from '@angular/material/table';

@Component({
  selector: 'mifosx-users',
  templateUrl: './users.component.html',
  styleUrls: ['./users.component.scss'],
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: false,
})
export class UsersComponent implements OnInit {
  displayedColumns = ['name', 'username', 'email', 'officeName', 'staffName', 'open'];
  dataSource = new MatTableDataSource<any>([]);
  @ViewChild(MatPaginator, { static: true }) paginator: MatPaginator;
  @ViewChild(MatSort, { static: true }) sort: MatSort;
  constructor(private route: ActivatedRoute) {}
  ngOnInit() {
    const users = this.route.snapshot.data.users || [];
    this.dataSource.data = users
      .filter((user: any) => user.isSelfServiceUser === true)
      .map((user: any) => ({
        ...user,
        name: [user.firstname, user.lastname].filter(Boolean).join(' ') || user.username,
        staffName:
          typeof user.staff === 'string'
            ? user.staff
            : user.staff?.displayName || [user.staff?.firstname, user.staff?.lastname].filter(Boolean).join(' '),
      }));
    this.dataSource.paginator = this.paginator;
    this.dataSource.sort = this.sort;
  }
  applyFilter(value: string) {
    this.dataSource.filter = value.trim().toLowerCase();
    this.dataSource.paginator?.firstPage();
  }
}
