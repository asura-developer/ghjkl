import { TestBed } from '@angular/core/testing';

import { IncoTermService } from './inco-term.service';

describe('IncoTermService', () => {
  let service: IncoTermService;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(IncoTermService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});
