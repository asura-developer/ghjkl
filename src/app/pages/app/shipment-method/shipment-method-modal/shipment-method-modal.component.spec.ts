import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ShipmentMethodModalComponent } from './shipment-method-modal.component';

describe('ShipmentMethodModalComponent', () => {
  let component: ShipmentMethodModalComponent;
  let fixture: ComponentFixture<ShipmentMethodModalComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ShipmentMethodModalComponent]
    })
    .compileComponents();
    
    fixture = TestBed.createComponent(ShipmentMethodModalComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
