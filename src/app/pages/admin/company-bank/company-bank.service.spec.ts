import { TestBed } from '@angular/core/testing';

import { CompanyBankService } from './company-bank.service';

describe('CompanyBankService', () => {
  let service: CompanyBankService;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(CompanyBankService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});
