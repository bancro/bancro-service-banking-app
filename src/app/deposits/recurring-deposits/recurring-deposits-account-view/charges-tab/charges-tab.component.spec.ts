import { ActivatedRoute, convertToParamMap } from '@angular/router';
import { of } from 'rxjs';
import { SharedModule } from 'app/shared/shared.module';
import { waitForAsync as async, ComponentFixture, TestBed } from '@angular/core/testing';

import { ChargesTabComponent } from './charges-tab.component';

describe('ChargesTabComponent', () => {
  let component: ChargesTabComponent;
  let fixture: ComponentFixture<ChargesTabComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      imports: [SharedModule],
      declarations: [ChargesTabComponent],
      providers: [
        {
          provide: ActivatedRoute,
          useValue: {
            parent: {
              data: of({
                recurringDepositsAccountData: {
                  id: 79,
                  charges: [],
                  status: { value: 'Active' },
                  currency: { code: 'NGN' },
                },
              }),
              parent: {
                snapshot: {
                  paramMap: convertToParamMap({ clientId: '46' }),
                  data: {
                    recurringDepositsAccountData: {
                      id: 79,
                      charges: [],
                      status: { value: 'Active' },
                      currency: { code: 'NGN' },
                    },
                  },
                },
              },
            },
          },
        },
      ],
    }).compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(ChargesTabComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('renders resolved account data', () => {
    expect(component.dataSource.data).toEqual([]);
  });
});
