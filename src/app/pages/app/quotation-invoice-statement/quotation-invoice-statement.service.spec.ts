import { TestBed } from '@angular/core/testing';

import { QuotationInvoiceStatementService } from './quotation-invoice-statement.service';

describe('QuotationInvoiceStatementService', () => {
  let service: QuotationInvoiceStatementService;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(QuotationInvoiceStatementService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});
