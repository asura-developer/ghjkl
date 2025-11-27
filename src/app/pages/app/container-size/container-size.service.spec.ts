import { TestBed } from '@angular/core/testing';

import { ContainerSizeService } from './container-size.service';

describe('ContainerSizeService', () => {
  let service: ContainerSizeService;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(ContainerSizeService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});
