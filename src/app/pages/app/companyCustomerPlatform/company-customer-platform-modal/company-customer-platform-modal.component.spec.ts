import { ComponentFixture, TestBed } from '@angular/core/testing';

import { CompanyCustomerPlatformModalComponent } from './company-customer-platform-modal.component';

describe('CompanyCustomerPlatformModalComponent', () => {
  let component: CompanyCustomerPlatformModalComponent;
  let fixture: ComponentFixture<CompanyCustomerPlatformModalComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [CompanyCustomerPlatformModalComponent]
    })
    .compileComponents();
    
    fixture = TestBed.createComponent(CompanyCustomerPlatformModalComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
