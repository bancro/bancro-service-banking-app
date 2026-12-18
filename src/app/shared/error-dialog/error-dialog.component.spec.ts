import { ComponentFixture, TestBed } from '@angular/core/testing';
import { MAT_DIALOG_DATA } from '@angular/material/dialog';
import { SharedModule } from '../shared.module';
import { ErrorDialogComponent } from './error-dialog.component';

describe('ErrorDialogComponent', () => {
  let fixture: ComponentFixture<ErrorDialogComponent>;
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [SharedModule],
      providers: [{ provide: MAT_DIALOG_DATA, useValue: 'Synthetic request failed. Please review the details.' }],
      errorOnUnknownElements: true,
      errorOnUnknownProperties: true,
    }).compileComponents();
    fixture = TestBed.createComponent(ErrorDialogComponent);
    fixture.detectChanges();
  });
  it('should create and display the supplied request error', () => {
    expect(fixture.componentInstance).toBeTruthy();
    expect(fixture.nativeElement.textContent).toContain('Synthetic request failed.');
    expect(fixture.nativeElement.querySelector('button').textContent).toContain('Cancel');
  });
  it('renders ordinary error text without interpreting markup', () => {
    fixture.componentInstance.data = '<strong>Synthetic error</strong>';
    fixture.detectChanges();
    expect(fixture.nativeElement.querySelector('p').textContent).toContain('<strong>');
    expect(fixture.nativeElement.querySelector('strong')).toBeNull();
  });
});
