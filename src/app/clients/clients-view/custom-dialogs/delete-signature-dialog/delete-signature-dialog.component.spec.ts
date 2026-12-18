import { ComponentFixture, TestBed } from '@angular/core/testing';
import { SharedModule } from '../../../../shared/shared.module';
import { DeleteSignatureDialogComponent } from './delete-signature-dialog.component';
import { MAT_DIALOG_DATA, MatDialogRef } from '@angular/material/dialog';
describe('DeleteSignatureDialogComponent', () => {
  let component: DeleteSignatureDialogComponent;
  let fixture: ComponentFixture<DeleteSignatureDialogComponent>;
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [SharedModule],
      declarations: [DeleteSignatureDialogComponent],
      providers: [
        {
          provide: MAT_DIALOG_DATA,
          useFactory: () => [
            { id: 91, name: 'otherDocument' },
            { id: 92, name: 'clientSignature' },
          ],
        },
      ],
      errorOnUnknownElements: true,
      errorOnUnknownProperties: true,
    }).compileComponents();
    fixture = TestBed.createComponent(DeleteSignatureDialogComponent);
    component = fixture.componentInstance;

    fixture.detectChanges();
  });
  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('confirms only the selected signature document', () => {
    expect(component.signatureId).toBe(92);
    const button = Array.from(fixture.nativeElement.querySelectorAll('button')).find((item: any) =>
      item.textContent.includes('Confirm'),
    ) as HTMLButtonElement;
    button.click();
    expect(TestBed.inject(MatDialogRef).close).toHaveBeenCalledWith({ delete: true, id: 92 });
  });
  it('offers upload when no signature exists without deleting other documents', () => {
    fixture.destroy();
    TestBed.inject(MAT_DIALOG_DATA).splice(1, 1);
    fixture = TestBed.createComponent(DeleteSignatureDialogComponent);
    fixture.detectChanges();
    expect(fixture.componentInstance.signatureId).toBeUndefined();
    expect(fixture.nativeElement.textContent).toContain('Upload');
    expect(fixture.nativeElement.textContent).not.toContain('Confirm');
  });
});
