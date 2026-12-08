import { TestBed } from '@angular/core/testing';

import { TasksService } from './tasks.service';
import { HttpTestingController } from '@angular/common/http/testing';

describe('TasksService', () => {
  beforeEach(() => TestBed.configureTestingModule({}));

  it('loads approval filter options from the search template endpoint', () => {
    const service = TestBed.inject(TasksService);
    service.getMakerCheckerTemplate().subscribe();
    const http = TestBed.inject(HttpTestingController);
    http.expectOne('/makercheckers/searchtemplate').flush({ actionNames: ['UPDATE'], entityNames: ['CONFIGURATION'] });
    http.verify();
  });

  it('should be created', () => {
    const service: TasksService = TestBed.inject(TasksService);
    expect(service).toBeTruthy();
  });
});
