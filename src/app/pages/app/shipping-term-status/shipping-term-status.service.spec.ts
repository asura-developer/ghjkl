import { TestBed } from '@angular/core/testing';

import { ShippingTermStatusService } from './shipping-term-status.service';

describe('ShippingTermStatusService', () => {
  let service: ShippingTermStatusService;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(ShippingTermStatusService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});
