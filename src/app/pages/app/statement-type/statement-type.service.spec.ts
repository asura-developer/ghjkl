import { TestBed } from '@angular/core/testing';

import { StatementTypeService } from './statement-type.service';

describe('StatementTypeService', () => {
  let service: StatementTypeService;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(StatementTypeService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});
