import { TestBed } from '@angular/core/testing';

import { CustomerFileManagerService } from './customer-file-manager.service';

describe('CustomerFileManagerService', () => {
  let service: CustomerFileManagerService;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(CustomerFileManagerService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});
