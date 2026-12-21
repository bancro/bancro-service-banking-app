import { ActivatedRoute, convertToParamMap } from '@angular/router';
import { of } from 'rxjs';
import { SharedModule } from 'app/shared/shared.module';
import { waitForAsync as async, ComponentFixture, TestBed } from '@angular/core/testing';

import { ExportTransactionsComponent } from './export-transactions.component';

describe('ExportTransactionsComponent', () => {
  let component: ExportTransactionsComponent;
  let fixture: ComponentFixture<ExportTransactionsComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      imports: [SharedModule],
      declarations: [ExportTransactionsComponent],
      providers: [
        {
          provide: ActivatedRoute,
          useValue: {
            parent: {
              data: of({ savingsAccountData: { id: 63, accountNo: '000000063' } }),
              parent: {
                snapshot: {
                  paramMap: convertToParamMap({ clientId: '46' }),
                  data: { savingsAccountData: { id: 63, accountNo: '000000063' } },
                },
              },
            },
          },
        },
      ],
    }).compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(ExportTransactionsComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('renders resolved account data', () => {
    expect(component.savingsAccountId).toBe('000000063');
    expect(component.transactionsReportForm.valid).toBe(false);
  });
});
