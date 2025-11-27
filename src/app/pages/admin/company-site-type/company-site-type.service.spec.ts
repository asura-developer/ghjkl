import { TestBed } from '@angular/core/testing';

import { CompanySiteTypeService } from './company-site-type.service';

describe('CompanySiteTypeService', () => {
  let service: CompanySiteTypeService;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(CompanySiteTypeService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});
