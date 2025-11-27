import { TestBed } from '@angular/core/testing';

import { CustomerApproachStatusFileManagerService } from './customer-approach-status-file-manager.service';

describe('CustomerApproachStatusFileManagerService', () => {
  let service: CustomerApproachStatusFileManagerService;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(CustomerApproachStatusFileManagerService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});
