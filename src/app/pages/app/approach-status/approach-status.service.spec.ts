import { TestBed } from '@angular/core/testing';

import { ApproachStatusService } from './approach-status.service';

describe('ApproachStatusService', () => {
  let service: ApproachStatusService;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(ApproachStatusService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});
