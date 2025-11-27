import { TestBed } from '@angular/core/testing';

import { CompanyCustomerPlatformService } from './company-customer-platform.service';

describe('CompanyCustomerPlatformService', () => {
  let service: CompanyCustomerPlatformService;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(CompanyCustomerPlatformService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});
