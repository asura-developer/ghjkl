import { ComponentFixture, TestBed } from '@angular/core/testing';

import { CustomerSignPreviewModalComponent } from './customer-sign-preview-modal.component';

describe('CustomerSignPreviewModalComponent', () => {
  let component: CustomerSignPreviewModalComponent;
  let fixture: ComponentFixture<CustomerSignPreviewModalComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [CustomerSignPreviewModalComponent]
    })
    .compileComponents();
    
    fixture = TestBed.createComponent(CustomerSignPreviewModalComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
