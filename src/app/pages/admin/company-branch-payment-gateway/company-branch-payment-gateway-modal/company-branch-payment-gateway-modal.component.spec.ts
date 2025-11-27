import { ComponentFixture, TestBed } from '@angular/core/testing';

import { CompanyBranchPaymentGatewayModalComponent } from './company-branch-payment-gateway-modal.component';

describe('CompanyBranchPaymentGatewayModalComponent', () => {
  let component: CompanyBranchPaymentGatewayModalComponent;
  let fixture: ComponentFixture<CompanyBranchPaymentGatewayModalComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [CompanyBranchPaymentGatewayModalComponent]
    })
    .compileComponents();
    
    fixture = TestBed.createComponent(CompanyBranchPaymentGatewayModalComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
