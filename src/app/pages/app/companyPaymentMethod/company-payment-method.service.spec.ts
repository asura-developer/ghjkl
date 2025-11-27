import { TestBed } from '@angular/core/testing';

import { CompanyPaymentMethodService } from './company-payment-method.service';

describe('CompanyPaymentMethodService', () => {
  let service: CompanyPaymentMethodService;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(CompanyPaymentMethodService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});
