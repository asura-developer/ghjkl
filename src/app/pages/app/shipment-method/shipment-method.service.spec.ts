import { TestBed } from '@angular/core/testing';

import { ShipmentMethodService } from './shipment-method.service';

describe('ShipmentMethodService', () => {
  let service: ShipmentMethodService;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(ShipmentMethodService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});
