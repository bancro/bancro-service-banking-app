import { ActivatedRoute } from '@angular/router';
import { of } from 'rxjs';
import { SharedModule } from 'app/shared/shared.module';
import { ComponentFixture, TestBed } from '@angular/core/testing';

import { EditCollateralComponent } from './edit-collateral.component';

describe('EditCollateralComponent', () => {
  let component: EditCollateralComponent;
  let fixture: ComponentFixture<EditCollateralComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [SharedModule],
      declarations: [EditCollateralComponent],
      providers: [
        {
          provide: ActivatedRoute,
          useValue: {
            data: of({
              clientCollateralData: {
                id: 1,
                name: 'Synthetic collateral',
                quantity: 2,
                total: 1000,
                totalCollateral: 800,
              },
            }),
            snapshot: {
              data: {
                clientCollateralData: {
                  id: 1,
                  name: 'Synthetic collateral',
                  quantity: 2,
                  total: 1000,
                  totalCollateral: 800,
                },
              },
            },
            parent: { snapshot: { params: { clientId: '46' } }, parent: { snapshot: { params: { clientId: '46' } } } },
          },
        },
      ],
    }).compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(EditCollateralComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('renders resolved customer data', () => {
    expect(component.clientCollateralForm.get('quantity').value).toBe(2);
  });
});
