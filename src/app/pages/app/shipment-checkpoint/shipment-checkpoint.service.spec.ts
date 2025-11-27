import { TestBed } from '@angular/core/testing';

import { ShipmentCheckpointService } from './shipment-checkpoint.service';

describe('ShipmentCheckpointService', () => {
  let service: ShipmentCheckpointService;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(ShipmentCheckpointService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});
