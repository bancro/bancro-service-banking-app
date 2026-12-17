import { SharedModule } from 'app/shared/shared.module';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ActivatedRoute, Router } from '@angular/router';
import { of } from 'rxjs';
import { CentersService } from '../centers.service';
import { EditCenterComponent } from './edit-center.component';

describe('EditCenterComponent', () => {
  let component: EditCenterComponent;
  let fixture: ComponentFixture<EditCenterComponent>;
  let service: jasmine.SpyObj<CentersService>;

  beforeEach(async () => {
    service = jasmine.createSpyObj('CentersService', ['executeEditCenter']);
    service.executeEditCenter.and.returnValue(of({ resourceId: 15 }));
    await TestBed.configureTestingModule({
      imports: [SharedModule],
      declarations: [EditCenterComponent],
      providers: [
        {
          provide: ActivatedRoute,
          useValue: {
            data: of({
              centerData: {
                id: 15,
                name: 'Original center',
                status: { value: 'Active' },
                staffOptions: [],
                staffId: 4,
                externalId: 'CENTER-15',
              },
            }),
          },
        },
        { provide: CentersService, useValue: service },
      ],
    }).compileComponents();
    spyOn(TestBed.inject(Router), 'navigate').and.returnValue(Promise.resolve(true));
    fixture = TestBed.createComponent(EditCenterComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('renders the resolved center name', () => {
    expect(fixture.nativeElement.querySelector('[formControlName="name"]').value).toBe('Original center');
  });

  it('submits the edited name rather than replacing it with the old name', () => {
    const input: HTMLInputElement = fixture.nativeElement.querySelector('[formControlName="name"]');
    input.value = 'Updated center';
    input.dispatchEvent(new Event('input'));
    fixture.detectChanges();
    fixture.nativeElement.querySelector('form').dispatchEvent(new Event('submit', { cancelable: true }));
    expect(service.executeEditCenter).toHaveBeenCalledWith(
      15,
      jasmine.objectContaining({
        name: 'Updated center',
        staffId: 4,
        externalId: 'CENTER-15',
      }),
    );
  });
});
