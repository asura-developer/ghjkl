import { ComponentFixture, TestBed } from '@angular/core/testing';

import { CompanyPaymentMethodModalComponent } from './company-payment-method-modal.component';

describe('CompanyPaymentMethodModalComponent', () => {
  let component: CompanyPaymentMethodModalComponent;
  let fixture: ComponentFixture<CompanyPaymentMethodModalComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [CompanyPaymentMethodModalComponent]
    })
    .compileComponents();
    
    fixture = TestBed.createComponent(CompanyPaymentMethodModalComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
