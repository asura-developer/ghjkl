import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ShipmentCheckpointDetailComponent } from './shipment-checkpoint-detail.component';

describe('ShipmentCheckpointDetailComponent', () => {
  let component: ShipmentCheckpointDetailComponent;
  let fixture: ComponentFixture<ShipmentCheckpointDetailComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ShipmentCheckpointDetailComponent]
    })
    .compileComponents();
    
    fixture = TestBed.createComponent(ShipmentCheckpointDetailComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
