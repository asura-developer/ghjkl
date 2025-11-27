import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ShippingServiceModalComponent } from './shipping-service-modal.component';

describe('ShippingServiceModalComponent', () => {
  let component: ShippingServiceModalComponent;
  let fixture: ComponentFixture<ShippingServiceModalComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ShippingServiceModalComponent]
    })
    .compileComponents();
    
    fixture = TestBed.createComponent(ShippingServiceModalComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
