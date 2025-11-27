import { TestBed } from '@angular/core/testing';

import { CompanyBranchCurrencyService } from './company-branch-currency.service';

describe('CompanyBranchCurrencyService', () => {
  let service: CompanyBranchCurrencyService;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(CompanyBranchCurrencyService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});
