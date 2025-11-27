import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ShippingTermStatusModalComponent } from './shipping-term-status-modal.component';

describe('ShippingTermStatusModalComponent', () => {
  let component: ShippingTermStatusModalComponent;
  let fixture: ComponentFixture<ShippingTermStatusModalComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ShippingTermStatusModalComponent]
    })
    .compileComponents();
    
    fixture = TestBed.createComponent(ShippingTermStatusModalComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
