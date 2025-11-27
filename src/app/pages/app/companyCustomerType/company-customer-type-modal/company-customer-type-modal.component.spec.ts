import { ComponentFixture, TestBed } from '@angular/core/testing';

import { CompanyCustomerTypeModalComponent } from './company-customer-type-modal.component';

describe('CompanyCustomerTypeModalComponent', () => {
  let component: CompanyCustomerTypeModalComponent;
  let fixture: ComponentFixture<CompanyCustomerTypeModalComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [CompanyCustomerTypeModalComponent]
    })
    .compileComponents();
    
    fixture = TestBed.createComponent(CompanyCustomerTypeModalComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
