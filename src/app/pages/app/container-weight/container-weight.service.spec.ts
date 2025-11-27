import { TestBed } from '@angular/core/testing';

import { ContainerWeightService } from './container-weight.service';

describe('ContainerWeightService', () => {
  let service: ContainerWeightService;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(ContainerWeightService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});
