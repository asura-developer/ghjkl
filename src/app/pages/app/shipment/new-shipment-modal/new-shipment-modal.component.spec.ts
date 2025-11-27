import { ComponentFixture, TestBed } from '@angular/core/testing';

import { NewShipmentModalComponent } from './new-shipment-modal.component';

describe('NewShipmentModalComponent', () => {
  let component: NewShipmentModalComponent;
  let fixture: ComponentFixture<NewShipmentModalComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [NewShipmentModalComponent]
    })
    .compileComponents();
    
    fixture = TestBed.createComponent(NewShipmentModalComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
