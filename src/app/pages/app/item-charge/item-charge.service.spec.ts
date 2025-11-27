import { TestBed } from '@angular/core/testing';

import { ItemChargeService } from './item-charge.service';

describe('ItemChargeService', () => {
  let service: ItemChargeService;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(ItemChargeService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});
