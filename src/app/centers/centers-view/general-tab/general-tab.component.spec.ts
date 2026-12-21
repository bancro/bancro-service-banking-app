import { waitForAsync as async, ComponentFixture, TestBed } from '@angular/core/testing';
import { ActivatedRoute } from '@angular/router';
import { of } from 'rxjs';
import { SharedModule } from 'app/shared/shared.module';

import { GeneralTabComponent } from './general-tab.component';

describe('GeneralTabComponent', () => {
  let component: GeneralTabComponent;
  let fixture: ComponentFixture<GeneralTabComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      imports: [SharedModule],
      providers: [
        {
          provide: ActivatedRoute,
          useValue: {
            data: of({
              centerSummaryData: [{ unavailable: true }],
              centerViewData: { status: { value: 'Pending' }, groupMembers: [] },
              savingsAccountData: { savingsAccounts: [] },
            }),
          },
        },
      ],
      declarations: [GeneralTabComponent],
    }).compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(GeneralTabComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('keeps a pending center visible when its summary is unavailable', () => {
    expect(fixture.nativeElement.textContent).toContain('Summary counts are unavailable');
    expect(component.centerViewData.status.value).toBe('Pending');
    expect(component.groupResourceData).toEqual([]);
  });
});
