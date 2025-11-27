import { ComponentFixture, TestBed } from '@angular/core/testing';

import { CustomerSignConfirmModalComponent } from './customer-sign-confirm-modal.component';

describe('CustomerSignConfirmModalComponent', () => {
  let component: CustomerSignConfirmModalComponent;
  let fixture: ComponentFixture<CustomerSignConfirmModalComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [CustomerSignConfirmModalComponent]
    })
    .compileComponents();
    
    fixture = TestBed.createComponent(CustomerSignConfirmModalComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
