import { ComponentFixture, TestBed } from '@angular/core/testing';

import { CompanyBranchPaymentMethodModalComponent } from './company-branch-payment-method-modal.component';

describe('CompanyBranchPaymentMethodModalComponent', () => {
  let component: CompanyBranchPaymentMethodModalComponent;
  let fixture: ComponentFixture<CompanyBranchPaymentMethodModalComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [CompanyBranchPaymentMethodModalComponent]
    })
    .compileComponents();
    
    fixture = TestBed.createComponent(CompanyBranchPaymentMethodModalComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
