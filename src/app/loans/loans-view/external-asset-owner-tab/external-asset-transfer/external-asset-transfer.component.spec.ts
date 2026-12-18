import { SharedModule } from 'app/shared/shared.module';
import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ExternalAssetTransferComponent } from './external-asset-transfer.component';

describe('ExternalAssetTransferComponent', () => {
  let component: ExternalAssetTransferComponent;
  let fixture: ComponentFixture<ExternalAssetTransferComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [SharedModule],
      declarations: [ExternalAssetTransferComponent],
    }).compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(ExternalAssetTransferComponent);
    component = fixture.componentInstance;
    component.transferData = { status: 'PENDING', owner: { externalId: 'SYNTHETIC-OWNER' }, details: {} };
    fixture.detectChanges();
  });

  it('renders the supplied transfer status', () => {
    expect(fixture.nativeElement.textContent).toContain('PENDING');
  });
});
