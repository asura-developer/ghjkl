import { TestBed } from '@angular/core/testing';

import { CustomerApproachStatusService } from './customer-approach-status.service';

describe('CustomerApproachStatusService', () => {
  let service: CustomerApproachStatusService;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(CustomerApproachStatusService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});
