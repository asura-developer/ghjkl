import { TestBed } from '@angular/core/testing';

import { CompanyBranchPaymentGatewayService } from './company-branch-payment-gateway.service';

describe('CompanyBranchPaymentGatewayService', () => {
  let service: CompanyBranchPaymentGatewayService;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(CompanyBranchPaymentGatewayService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});
