import { TestBed } from '@angular/core/testing';

import { CompanyCustomerTypeService } from './company-customer-type.service';

describe('CompanyCustomerTypeService', () => {
  let service: CompanyCustomerTypeService;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(CompanyCustomerTypeService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});
