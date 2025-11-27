import { TestBed } from '@angular/core/testing';

import { StatementAmountService } from './statement-amount.service';

describe('StatementAmountService', () => {
  let service: StatementAmountService;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(StatementAmountService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});
