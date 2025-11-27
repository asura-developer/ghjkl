import { TestBed } from '@angular/core/testing';

import { CompanyBranchPaymentMethodService } from './company-branch-payment-method.service';

describe('CompanyBranchPaymentMethodService', () => {
  let service: CompanyBranchPaymentMethodService;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(CompanyBranchPaymentMethodService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});
