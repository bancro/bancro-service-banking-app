import { Component, Input, OnInit, ViewChild, ChangeDetectionStrategy } from '@angular/core';
import { MatDialog } from '@angular/material/dialog';
import { MatPaginator } from '@angular/material/paginator';
import { MatSort } from '@angular/material/sort';
import { MatTable, MatTableDataSource } from '@angular/material/table';
import { UploadDocumentDialogComponent } from 'app/clients/clients-view/custom-dialogs/upload-document-dialog/upload-document-dialog.component';
import { ClientsService } from 'app/clients/clients.service';
import { LoansService } from 'app/loans/loans.service';
import { SavingsService } from 'app/savings/savings.service';
import { DeleteDialogComponent } from 'app/shared/delete-dialog/delete-dialog.component';
import { Observable } from 'rxjs';
import { finalize } from 'rxjs/operators';

@Component({
  selector: 'mifosx-entity-documents-tab',
  templateUrl: './entity-documents-tab.component.html',
  styleUrls: ['./entity-documents-tab.component.scss'],
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: false,
})
export class EntityDocumentsTabComponent implements OnInit {
  @ViewChild('documentsTable', { static: true }) documentsTable: MatTable<Element>;

  @Input() entityId: string;
  @Input() entityType: string;
  @Input() entityDocuments: any;

  @Input() callbackUpload: (documentData: FormData) => Observable<any>;
  @Input() callbackDownload: (documentId: string) => void;
  @Input() callbackDelete: (documentId: string) => Observable<any>;

  /** Status of the loan account */
  status: any;
  /** Choice */
  choice: boolean;
  notice = '';
  error = '';
  deleting = new Set<string>();

  /** Columns to be displayed in loan documents table. */
  displayedColumns: string[] = ['name', 'description', 'filename', 'actions'];
  /** Data source for loan documents table. */
  dataSource: MatTableDataSource<any>;

  /** Paginator for codes table. */
  @ViewChild(MatPaginator) set paginator(value: MatPaginator) {
    if (this.dataSource) {
      this.dataSource.paginator = value;
    }
  }
  /** Sorter for codes table. */
  @ViewChild(MatSort) set sort(value: MatSort) {
    if (this.dataSource) {
      this.dataSource.sort = value;
    }
  }

  /**
   *
   * @param {MatDialog} dialog Dialog for Inputs.
   * @param {SavingsService} savingsService Savings Account services.
   * @param {LoansService} loansService Loan Account services.
   * @param {ClientsService} clientsService Client services.
   */
  constructor(
    public dialog: MatDialog,
    private savingsService: SavingsService,
    private loansService: LoansService,
    private clientsService: ClientsService,
  ) {}

  ngOnInit() {
    this.entityDocuments = this.entityDocuments || [];
    this.dataSource = new MatTableDataSource(this.entityDocuments);
  }

  downloadDocument(documentId: string) {
    this.callbackDownload(documentId);
  }

  uploadDocument() {
    this.error = '';
    this.notice = '';
    const uploadDocumentDialogRef = this.dialog.open(UploadDocumentDialogComponent, {
      data: { documentIdentifier: false, entityType: 'Loan' },
    });
    uploadDocumentDialogRef.afterClosed().subscribe((dialogResponse: any) => {
      if (dialogResponse) {
        const formData: FormData = new FormData();
        formData.append('name', dialogResponse.fileName);
        formData.append('file', dialogResponse.file);
        formData.append('description', dialogResponse.description);
        this.callbackUpload(formData).subscribe({
          next: (res: any) => {
            this.entityDocuments.push({
              id: res.resourceId,
              parentEntityType: this.entityType,
              parentEntityId: this.entityId,
              name: dialogResponse.fileName,
              description: dialogResponse.description,
              fileName: dialogResponse.file.name,
            });
            this.dataSource.data = [...this.entityDocuments];
            this.notice = 'Document uploaded.';
          },
          error: () => {
            this.error = 'Documents / Upload: The document could not be uploaded. Check the file and try again.';
          },
        });
      }
    });
  }

  deleteDocument(documentId: string, name: number) {
    if (this.deleting.has(documentId)) {
      return;
    }
    const deleteDocumentDialogRef = this.dialog.open(DeleteDialogComponent, {
      data: { deleteContext: `Document: ${name}` },
    });
    deleteDocumentDialogRef.afterClosed().subscribe((response: any) => {
      if (response?.delete && !this.deleting.has(documentId)) {
        this.deleting.add(documentId);
        this.error = '';
        this.callbackDelete(documentId)
          .pipe(finalize(() => this.deleting.delete(documentId)))
          .subscribe({
            next: () => {
              const index = this.entityDocuments.findIndex((document: any) => document.id === documentId);
              if (index >= 0) {
                this.entityDocuments.splice(index, 1);
              }
              this.dataSource.data = [...this.entityDocuments];
              this.notice = 'Document deleted.';
            },
            error: () =>
              (this.error = 'Documents / Delete: The document could not be deleted. It remains in the list.'),
          });
      }
    });
  }
}
