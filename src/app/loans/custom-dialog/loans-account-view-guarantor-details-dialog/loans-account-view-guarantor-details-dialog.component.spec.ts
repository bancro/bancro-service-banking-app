import { ComponentFixture, TestBed } from '@angular/core/testing';
import { SharedModule } from '../../../shared/shared.module';
import { LoansAccountViewGuarantorDetailsDialogComponent } from './loans-account-view-guarantor-details-dialog.component';
import { MAT_DIALOG_DATA, MatDialogRef } from '@angular/material/dialog';
describe('LoansAccountViewGuarantorDetailsDialogComponent', () => {
  let component: LoansAccountViewGuarantorDetailsDialogComponent;
  let fixture: ComponentFixture<LoansAccountViewGuarantorDetailsDialogComponent>;
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [SharedModule],
      declarations: [LoansAccountViewGuarantorDetailsDialogComponent],
      providers: [
        {
          provide: MAT_DIALOG_DATA,
          useFactory: () => ({
            guarantorData: {
              firstname: 'Synthetic',
              lastname: 'Guarantor',
              clientRelationshipType: { name: 'Family' },
              guarantorType: { value: 'External' },
              status: true,
            },
          }),
        },
      ],
      errorOnUnknownElements: true,
      errorOnUnknownProperties: true,
    }).compileComponents();
    fixture = TestBed.createComponent(LoansAccountViewGuarantorDetailsDialogComponent);
    component = fixture.componentInstance;

    fixture.detectChanges();
  });
  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('shows the supplied identity, relationship and active status', () => {
    const text = fixture.nativeElement.textContent;
    expect(text).toContain('Synthetic');
    expect(text).toContain('Family');
    expect(text).toContain('External');
    expect(text).toContain('Active');
  });
  it('shows deleted status and closes without a mutation on Cancel', () => {
    component.data.guarantorData.status = false;
    fixture.detectChanges();
    expect(fixture.nativeElement.textContent).toContain('Deleted');
    fixture.nativeElement.querySelector('button').click();
    expect(TestBed.inject(MatDialogRef).close).toHaveBeenCalled();
  });
});
