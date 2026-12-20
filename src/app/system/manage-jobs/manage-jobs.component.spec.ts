import { SharedModule } from 'app/shared/shared.module';
import { ManageSchedulerJobsComponent } from 'app/system/manage-jobs/scheduler-jobs/manage-scheduler-jobs.component';
import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ManageJobsComponent } from './manage-jobs.component';

describe('ManageJobsComponent', () => {
  let component: ManageJobsComponent;
  let fixture: ComponentFixture<ManageJobsComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [SharedModule],
      errorOnUnknownElements: true,
      errorOnUnknownProperties: true,
      declarations: [ManageJobsComponent, ManageSchedulerJobsComponent]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(ManageJobsComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
