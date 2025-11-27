import { TestBed } from '@angular/core/testing';

import { ReimbursementStatementTypeService } from './reimbursement-statement-type.service';

describe('ReimbursementStatementTypeService', () => {
  let service: ReimbursementStatementTypeService;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(ReimbursementStatementTypeService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});
